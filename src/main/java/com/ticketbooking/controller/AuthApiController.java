package com.ticketbooking.controller;

import com.ticketbooking.dto.AuthResponseDTO;
import com.ticketbooking.dto.UserLoginDTO;
import com.ticketbooking.dto.UserRegistrationDTO;
import com.ticketbooking.model.User;
import com.ticketbooking.security.JwtUtil;
import com.ticketbooking.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthApiController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthApiController(UserService userService,
                             AuthenticationManager authenticationManager,
                             JwtUtil jwtUtil) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDTO> register(@Valid @RequestBody UserRegistrationDTO dto) {
        User user = userService.register(dto);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(AuthResponseDTO.builder()
                .token(token).email(user.getEmail())
                .fullName(user.getFullName()).role(user.getRole().name())
                .message("Registration successful").build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody UserLoginDTO dto) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword()));
        User user = (User) auth.getPrincipal();
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(AuthResponseDTO.builder()
                .token(token).email(user.getEmail())
                .fullName(user.getFullName()).role(user.getRole().name())
                .message("Login successful").build());
    }
}
