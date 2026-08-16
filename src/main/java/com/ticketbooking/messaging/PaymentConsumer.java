package com.ticketbooking.messaging;

import com.ticketbooking.config.RabbitMQConfig;
import com.ticketbooking.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class PaymentConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentConsumer.class);
    private final PaymentService paymentService;

    public PaymentConsumer(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @RabbitListener(queues = RabbitMQConfig.PAYMENT_QUEUE)
    public void processPayment(PaymentMessage message) {
        log.info("Processing payment for booking: {}", message.getBookingReference());
        try {
            paymentService.processPayment(message);
            log.info("Payment processed for booking: {}", message.getBookingReference());
        } catch (Exception e) {
            log.error("Payment processing failed for booking: {}", message.getBookingReference(), e);
            throw e; // triggers DLQ
        }
    }
}
