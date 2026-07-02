package com.kaushik.scheduler;

import com.kaushik.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AccountDeletionScheduler {

    @Autowired
    private UserService userService;

    @Scheduled(cron = "0 0 3 * * *")
    public void runPermanentDeletion() {
        userService.permanentlyDeleteExpiredAccounts();
    }
}