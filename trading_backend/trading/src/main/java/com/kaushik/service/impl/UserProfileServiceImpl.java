package com.kaushik.service.impl;

import com.kaushik.model.User;
import com.kaushik.model.UserProfile;
import com.kaushik.repository.UserProfileRepository;
import com.kaushik.service.UserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserProfileServiceImpl implements UserProfileService {

    @Autowired
    private UserProfileRepository userProfileRepository;

    @Override
    public UserProfile getProfileByUser(User user) {
        return userProfileRepository
                .findByUserId(user.getId())
                .orElse(new UserProfile());
    }

    @Override
    public UserProfile updateProfile(User user, UserProfile updatedProfile) {

        UserProfile profile = userProfileRepository
                .findByUserId(user.getId())
                .orElse(new UserProfile());

        profile.setUser(user);
        profile.setDateOfBirth(updatedProfile.getDateOfBirth());
        profile.setGender(updatedProfile.getGender());
        profile.setPanNumber(updatedProfile.getPanNumber());
        profile.setMobile(updatedProfile.getMobile());
        profile.setAddress(updatedProfile.getAddress());
        profile.setCity(updatedProfile.getCity());
        profile.setPostcode(updatedProfile.getPostcode());
        profile.setCountry(updatedProfile.getCountry());

        return userProfileRepository.save(profile);
    }
}