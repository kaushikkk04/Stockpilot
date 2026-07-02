package com.kaushik.controller;

import com.kaushik.model.*;
import com.kaushik.request.ChangePasswordRequest;
import com.kaushik.request.DeleteAccountRequest;
import com.kaushik.request.ForgotPasswordTokenRequest;
import com.kaushik.domain.VerificationType;
import com.kaushik.request.ResetPasswordRequest;
import com.kaushik.response.ApiResponse;
import com.kaushik.response.AuthResponse;
import com.kaushik.response.DeleteEligibilityResponse;
import com.kaushik.service.*;
import com.kaushik.service.impl.EmailService;
import com.kaushik.utils.OtpUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private VerificationCodeService verificationCodeService;

    @Autowired
    private ForgotPasswordService forgotPasswordService;

    @Autowired
    private UserProfileService userProfileService;

    @Autowired
    private WalletService walletService;

    @Autowired
    private AssetService assetService;

    @GetMapping("/api/users/profile")
    public ResponseEntity<User> getUserProfile(@RequestHeader("Authorization") String jwt) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);

        return new ResponseEntity<User>(user, HttpStatus.OK);
    }

    @PostMapping("/api/users/verification/{verificationType}/send-otp")
    public ResponseEntity<String> sendVerificationOtp(@RequestHeader("Authorization") String jwt,
                                                    @PathVariable VerificationType verificationType) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);

        VerificationCode verificationCode = verificationCodeService.getVerificationCodeByUser(user.getId());

        if (verificationCode != null){
            verificationCodeService.deleteVerificationCodeById(verificationCode);
        }

        verificationCode = verificationCodeService.sendVerificationCode(user, verificationType);

        if (verificationType.equals(VerificationType.EMAIL)){
            emailService.sendVerificationOtpEmail(user.getEmail(), verificationCode.getOtp());
        }

        return new ResponseEntity<>("Verification Otp sent successfully.", HttpStatus.OK);
    }

    @PatchMapping("/api/users/enable-two-factor/verify-otp/{otp}")
    public ResponseEntity<User> enableTwoFactorAuthentication( @PathVariable String otp,
            @RequestHeader("Authorization") String jwt) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);

        VerificationCode verificationCode = verificationCodeService.getVerificationCodeByUser(user.getId());

        if (verificationCode == null){
            throw new RuntimeException("No OTP found. Please request a new OTP first.");
        }

        String sendTo = verificationCode.getVerificationType().equals(VerificationType.EMAIL) ?
                verificationCode.getEmail() : verificationCode.getMobile();

        boolean isVerified = verificationCode.getOtp().equals(otp);

        if (isVerified){
            User updatedUser = userService.enableTwoFactorAuthentication(verificationCode.getVerificationType(), sendTo, user);

            verificationCodeService.deleteVerificationCodeById(verificationCode);

            return new ResponseEntity<>(updatedUser, HttpStatus.OK);

        }

        throw new RuntimeException("Wrong Otp.");
    }

    @PostMapping("/auth/users/reset-password/send-otp")
    public ResponseEntity<AuthResponse> sendForgotPasswordOtp(
            @RequestBody ForgotPasswordTokenRequest request) throws Exception {

        User user = userService.findUserByEmail(request.getSendTo());
        String otp = OtpUtils.generateOTP();
        UUID uuid = UUID.randomUUID();
        String id = uuid.toString();

        ForgotPasswordToken token = forgotPasswordService.findByUser(user.getId());

        if (token == null){
            token = forgotPasswordService.createToken(user, id, otp, request.getVerificationType(), request.getSendTo());
        }

        if (request.getVerificationType().equals(VerificationType.EMAIL)){
            emailService.sendVerificationOtpEmail(user.getEmail(), token.getOtp());
        }

        AuthResponse response = new AuthResponse();
        response.setSession(token.getId());
        response.setMessage("Password reset Otp sent successfully.");

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PatchMapping("/auth/users/reset-password/verify-otp")
    public ResponseEntity<ApiResponse> resetPassword(
            @RequestParam String id,
            @RequestBody ResetPasswordRequest request) throws Exception {


        ForgotPasswordToken forgotPasswordToken = forgotPasswordService.findById(id);

        boolean isVerified = forgotPasswordToken.getOtp().equals(request.getOtp());

        if (isVerified){
            try {
                userService.updatePassword(forgotPasswordToken.getUser(), request.getPassword());
                ApiResponse response = new ApiResponse();
                response.setMessage("Password updated successfully.");
                return new ResponseEntity<>(response, HttpStatus.ACCEPTED);
            } catch (RuntimeException e) {
                ApiResponse response = new ApiResponse();
                response.setMessage(e.getMessage());
                return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
            }
        }

        throw new Exception("Wrong Otp.");
    }

    @GetMapping("/api/users/profile/details")
    public ResponseEntity<UserProfile> getUserProfileDetails(
            @RequestHeader("Authorization") String jwt) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);
        UserProfile profile = userProfileService.getProfileByUser(user);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/api/users/profile/details")
    public ResponseEntity<UserProfile> updateUserProfile(
            @RequestHeader("Authorization") String jwt,
            @RequestBody UserProfile userProfile) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);
        UserProfile updated = userProfileService.updateProfile(user, userProfile);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/api/users/change-password")
    public ResponseEntity<ApiResponse> changePassword(
            @RequestHeader("Authorization") String jwt,
            @RequestBody ChangePasswordRequest request) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);

        try {
            userService.changePassword(user, request.getOldPassword(), request.getNewPassword());
            ApiResponse response = new ApiResponse();
            response.setMessage("Password changed successfully.");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse response = new ApiResponse();
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @PatchMapping("/api/users/delete-account/confirm")
    public ResponseEntity<ApiResponse> confirmAccountDeletion(
            @RequestHeader("Authorization") String jwt,
            @RequestBody DeleteAccountRequest request) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);

        try {
            userService.requestAccountDeletion(
                    user, request.getPassword(), request.getReason(),
                    request.getReasonOther(), request.getOtp()
            );
            ApiResponse response = new ApiResponse();
            response.setMessage("Account scheduled for deletion. Log in within 10 days to recover it.");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse response = new ApiResponse();
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/api/users/verify-password")
    public ResponseEntity<ApiResponse> verifyPassword(
            @RequestHeader("Authorization") String jwt,
            @RequestBody Map<String, String> body) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);

        try {
            userService.verifyPassword(user, body.get("password"));
            ApiResponse response = new ApiResponse();
            response.setMessage("Password verified.");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse response = new ApiResponse();
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/api/users/delete-account/eligibility")
    public ResponseEntity<DeleteEligibilityResponse> checkDeleteEligibility(
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        Wallet wallet = walletService.getUserWallet(user);
        List<Asset> assets = assetService.getUsersAssets(user.getId());

        DeleteEligibilityResponse response = new DeleteEligibilityResponse();
        response.setWalletBalance(wallet.getBalance());
        response.setAssetCount(assets.size());
        response.setEligible(
                wallet.getBalance().compareTo(BigDecimal.ZERO) == 0 && assets.isEmpty()
        );

        return ResponseEntity.ok(response);
    }

}
