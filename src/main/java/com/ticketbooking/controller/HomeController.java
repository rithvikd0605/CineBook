package com.ticketbooking.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.ui.Model;

@Controller
public class HomeController {
    @GetMapping("/")
    public String home() { return "redirect:/events"; }

    @GetMapping("/admin")
    public String adminHome() { return "redirect:/admin/analytics"; }

    @GetMapping("/error")
    public String errorPage(@RequestParam(required = false) String code, Model model) {
        model.addAttribute("error", "Error " + (code != null ? code : "500"));
        return "error";
    }
}
