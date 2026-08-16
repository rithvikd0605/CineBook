package com.ticketbooking.config;

import com.ticketbooking.dto.UserRegistrationDTO;
import com.ticketbooking.model.User;
import com.ticketbooking.model.enums.UserRole;
import com.ticketbooking.repository.UserRepository;
import com.ticketbooking.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Create default admin if not exists
        if (!userRepository.existsByEmail("admin@ticketbooking.com")) {
            User admin = User.builder()
                    .fullName("System Admin")
                    .email("admin@ticketbooking.com")
                    .password(passwordEncoder.encode("Admin@1234"))
                    .phone("9999999999")
                    .role(UserRole.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
            log.info("Default admin created: admin@ticketbooking.com / Admin@1234");
        }

        // Create default test user if not exists
        if (!userRepository.existsByEmail("user@ticketbooking.com")) {
            User user = User.builder()
                    .fullName("Test User")
                    .email("user@ticketbooking.com")
                    .password(passwordEncoder.encode("User@1234"))
                    .phone("8888888888")
                    .role(UserRole.USER)
                    .enabled(true)
                    .build();
            userRepository.save(user);
            log.info("Default test user created: user@ticketbooking.com / User@1234");
        }
    }
}
