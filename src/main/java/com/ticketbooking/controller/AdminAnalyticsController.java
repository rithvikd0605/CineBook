package com.ticketbooking.controller;

import com.ticketbooking.dto.AnalyticsDTO;
import com.ticketbooking.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
@RequestMapping("/admin/analytics")
public class AdminAnalyticsController {

    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping
    public String dashboard(Model model) {
        try {
            model.addAttribute("analytics", analyticsService.getAnalytics());
        } catch (Exception e) {
            model.addAttribute("analytics", new AnalyticsDTO());
            model.addAttribute("error", "Could not load analytics: " + e.getMessage());
        }
        return "admin/analytics/dashboard";
    }

    @GetMapping("/api")
    @ResponseBody
    public ResponseEntity<AnalyticsDTO> getAnalyticsApi() {
        return ResponseEntity.ok(analyticsService.getAnalytics());
    }
}
