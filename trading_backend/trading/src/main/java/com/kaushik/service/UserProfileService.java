package com.kaushik.service;

import com.kaushik.model.User;
import com.kaushik.model.UserProfile;

public interface UserProfileService {
    UserProfile getProfileByUser(User user);

    UserProfile updateProfile(User user, UserProfile userProfile);
}
