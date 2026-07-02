package com.kaushik.controller;

import com.kaushik.config.JwtProvider;
import com.kaushik.domain.AccountStatus;
import com.kaushik.domain.VerificationType;
import com.kaushik.model.PendingUserVerification;
import com.kaushik.model.TwoFactorOTP;
import com.kaushik.model.User;
import com.kaushik.repository.UserRepository;
import com.kaushik.request.VerifySignupOtpRequest;
import com.kaushik.response.AuthResponse;
import com.kaushik.service.PendingUserVerificationService;
import com.kaushik.service.UserService;
import com.kaushik.service.WatchlistService;
import com.kaushik.service.impl.CustomUserDetailsService;
import com.kaushik.service.impl.EmailService;
import com.kaushik.service.TwoFactorOtpService;
import com.kaushik.service.impl.SmsServiceImpl;
import com.kaushik.utils.OtpUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    @Autowired
    private TwoFactorOtpService twoFactorOtpService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private WatchlistService watchlistService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserService userService;

    @Autowired
    private SmsServiceImpl smsService;

    @Autowired
    private PendingUserVerificationService pendingUserVerificationService;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> register(@RequestBody User user) throws Exception {

        User isEmailExist = userRepository.findByEmail(user.getEmail());

        if(isEmailExist != null){
            throw new RuntimeException("Email is already used.");
        }

        String otp = OtpUtils.generateOTP();

        pendingUserVerificationService.createOrUpdatePendingUser(
                user.getFullName(),
                user.getEmail(),
                passwordEncoder.encode(user.getPassword()),
                otp
        );

        emailService.sendSignupOtpEmail(user.getEmail(), otp);

        AuthResponse response = new AuthResponse();
        response.setStatus(true);
        response.setMessage("OTP sent to your email.");

        return new ResponseEntity<>(response, HttpStatus.OK);}

    @PostMapping("/signin")
    public ResponseEntity<AuthResponse> login(@RequestBody User user) throws Exception {

        String userName = user.getEmail();
        String password = user.getPassword();

        Authentication auth = authenticate(userName, password);
        SecurityContextHolder.getContext().setAuthentication(auth);

        String jwt = JwtProvider.generateToken(auth);

        User authUser = userRepository.findByEmail(userName);

        if (authUser.getAccountStatus() == AccountStatus.PENDING_DELETION) {
            authUser.setAccountStatus(AccountStatus.ACTIVE);
            authUser.setDeletionScheduledAt(null);
            authUser.setDeletionReason(null);
            authUser.setDeletionReasonOther(null);
            userRepository.save(authUser);
        }

        if (authUser.getTwoFactorAuth() !=null && authUser.getTwoFactorAuth().isEnabled()){
            AuthResponse response = new AuthResponse();
            response.setMessage("Two Factor Authentication is Enabled.");
            response.setTwoFactorAuthEnabled(true);

            TwoFactorOTP oldTwoFactorOTP = twoFactorOtpService.findByUser(authUser.getId());
            if (oldTwoFactorOTP != null){
                twoFactorOtpService.deleteTwoFactorOtp(oldTwoFactorOTP);
            }

// Create OTP entry but don't send yet — user will choose method
            String otp = OtpUtils.generateOTP();
            TwoFactorOTP newTwoFactorOTP = twoFactorOtpService.createTwoFactorOtp(authUser, otp, jwt);

            response.setSession(newTwoFactorOTP.getId());
            return new ResponseEntity<>(response, HttpStatus.ACCEPTED);

        }

        AuthResponse response = new AuthResponse();
        response.setJwt(jwt);
        response.setStatus(true);
        response.setMessage("Login Success.");

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    private Authentication authenticate(String userName, String password) {
        UserDetails userDetails;
        try {
            userDetails = customUserDetailsService.loadUserByUsername(userName);
        } catch (org.springframework.security.core.userdetails.UsernameNotFoundException e) {
            throw new BadCredentialsException("USER_NOT_FOUND");
        }

        if (!passwordEncoder.matches(password, userDetails.getPassword())){
            throw new BadCredentialsException("WRONG_PASSWORD");
        }

        return new UsernamePasswordAuthenticationToken(userDetails, password, userDetails.getAuthorities());
    }


    @PostMapping("/two-factor/otp/{otp}")
    public ResponseEntity<AuthResponse> verifySigninOtp(
            @PathVariable String otp,
            @RequestParam String id,
            @RequestParam(required = false, defaultValue = "EMAIL") String verificationType) throws Exception {

        TwoFactorOTP twoFactorOTP = twoFactorOtpService.findById(id);

        if (twoFactorOTP == null) {
            throw new RuntimeException("Invalid session. Please login again.");
        }

        boolean isValid = false;

        if ("MOBILE".equals(verificationType)) {
            String mobile = twoFactorOTP.getUser().getProfile().getMobile();
            String formattedMobile = mobile.startsWith("+") ? mobile : "+91" + mobile;
            isValid = smsService.verifyOtp(formattedMobile, otp);
        } else {
            isValid = twoFactorOtpService.verifyTwoFactorOtp(twoFactorOTP, otp);
        }

        if (isValid) {
            AuthResponse response = new AuthResponse();
            response.setMessage("Two Factor Authentication Verified.");
            response.setTwoFactorAuthEnabled(true);
            response.setJwt(twoFactorOTP.getJwt());
            return new ResponseEntity<>(response, HttpStatus.OK);
        }
        throw new RuntimeException("Invalid OTP.");
    }

    @PostMapping("/two-factor/send-otp")
    public ResponseEntity<AuthResponse> sendEnableOtp(
            @RequestHeader("Authorization") String jwt,
            @RequestBody(required = false) Map<String, String> body) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        TwoFactorOTP oldOtp = twoFactorOtpService.findByUser(user.getId());
        if (oldOtp != null) {
            twoFactorOtpService.deleteTwoFactorOtp(oldOtp);
        }

        String otp = OtpUtils.generateOTP();
        TwoFactorOTP newOtp = twoFactorOtpService.createTwoFactorOtp(user, otp, jwt);

        String verificationType = body != null ? body.get("verificationType") : "EMAIL";

        if ("MOBILE".equals(verificationType)) {
            String mobile = user.getProfile().getMobile();
            String formattedMobile = mobile.startsWith("+") ? mobile : "+91" + mobile;
            smsService.sendOtp(formattedMobile);
        } else {
            emailService.sendVerificationOtpEmail(user.getEmail(), otp);
        }

        AuthResponse response = new AuthResponse();
        response.setMessage("OTP sent to your " + (
                "MOBILE".equals(verificationType) ? "mobile." : "email."
        ));
        response.setSession(newOtp.getId());
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
    @PatchMapping("/two-factor/enable")
    public ResponseEntity<AuthResponse> enableTwoFactor(
            @RequestParam String otp,
            @RequestParam String session,
            @RequestParam(defaultValue = "EMAIL") String verificationType,
            @RequestHeader("Authorization") String jwt) throws Exception {

        TwoFactorOTP twoFactorOTP = twoFactorOtpService.findById(session);

        if (twoFactorOTP == null) {
            throw new RuntimeException("Invalid session.");
        }

        boolean isValid = false;

        if ("MOBILE".equalsIgnoreCase(verificationType)) {

            String mobile = twoFactorOTP.getUser().getProfile().getMobile();

            if (mobile == null || mobile.isBlank()) {
                throw new RuntimeException("Mobile number not found.");
            }

            String formattedMobile = mobile.startsWith("+")
                    ? mobile
                    : "+91" + mobile;

            isValid = smsService.verifyOtp(formattedMobile, otp);

        } else {

            isValid = twoFactorOtpService.verifyTwoFactorOtp(twoFactorOTP, otp);

        }

        if (!isValid) {
            throw new RuntimeException("Invalid OTP.");
        }

        User user = userService.findUserProfileByJwt(jwt);

        if ("MOBILE".equalsIgnoreCase(verificationType)) {

            userService.enableTwoFactorAuthentication(
                    VerificationType.MOBILE,
                    user.getProfile().getMobile(),
                    user
            );

        } else {

            userService.enableTwoFactorAuthentication(
                    VerificationType.EMAIL,
                    user.getEmail(),
                    user
            );

        }

        twoFactorOtpService.deleteTwoFactorOtp(twoFactorOTP);

        AuthResponse response = new AuthResponse();
        response.setMessage("Two Factor Authentication Enabled.");
        response.setTwoFactorAuthEnabled(true);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PostMapping("/two-factor/signin/send-otp")
    public ResponseEntity<AuthResponse> sendSigninOtp(
            @RequestParam String session,
            @RequestParam String verificationType) throws Exception {

        TwoFactorOTP twoFactorOTP = twoFactorOtpService.findById(session);

        if (twoFactorOTP == null) {
            throw new RuntimeException("Invalid session. Please login again.");
        }

        if ("MOBILE".equals(verificationType)) {
            String mobile = twoFactorOTP.getUser().getProfile().getMobile();
            String formattedMobile = mobile.startsWith("+") ? mobile : "+91" + mobile;
            smsService.sendOtp(formattedMobile);
        } else {
            emailService.sendVerificationOtpEmail(
                    twoFactorOTP.getUser().getEmail(),
                    twoFactorOTP.getOtp()
            );
        }

        AuthResponse response = new AuthResponse();
        response.setMessage("OTP sent to your " +
                ("MOBILE".equals(verificationType) ? "mobile." : "email."));
        response.setSession(session);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PostMapping("/signup/verify")
    public ResponseEntity<AuthResponse> verifySignupOtp(
            @RequestBody VerifySignupOtpRequest request) throws Exception {

        PendingUserVerification pending =
                pendingUserVerificationService.findByEmail(request.getEmail());

        if (pending == null) {
            throw new RuntimeException("Signup request not found.");
        }

        if (pendingUserVerificationService.isOtpExpired(pending)) {
            pendingUserVerificationService.deleteByEmail(request.getEmail());
            throw new RuntimeException("OTP has expired.");
        }

        if (!pending.getOtp().equals(request.getOtp())) {
            throw new RuntimeException("Invalid OTP.");
        }

        User newUser = new User();
        newUser.setFullName(pending.getFullName());
        newUser.setEmail(pending.getEmail());
        newUser.setPassword(pending.getPassword());

        User savedUser = userRepository.save(newUser);

        watchlistService.createWatchlist(savedUser);

        UserDetails userDetails =
                customUserDetailsService.loadUserByUsername(savedUser.getEmail());

        Authentication auth = new UsernamePasswordAuthenticationToken(
                userDetails,
                userDetails.getPassword(),
                userDetails.getAuthorities()
        );

        SecurityContextHolder.getContext().setAuthentication(auth);

        String jwt = JwtProvider.generateToken(auth);

        pendingUserVerificationService.deleteByEmail(savedUser.getEmail());

        AuthResponse response = new AuthResponse();
        response.setJwt(jwt);
        response.setStatus(true);
        response.setMessage("Registration successful.");

        return ResponseEntity.ok(response);
    }
    }
