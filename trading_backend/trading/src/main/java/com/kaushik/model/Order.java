    package com.kaushik.model;

    import com.kaushik.domain.OrderStatus;
    import com.kaushik.domain.OrderType;
    import jakarta.persistence.*;
    import lombok.Data;

    import java.math.BigDecimal;
    import java.time.LocalDateTime;

    @Entity
    @Data
    @Table(name = "orders")
    public class Order {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @ManyToOne
        private User user;

        @Column(nullable = false)
        private OrderType orderType;

        @Column(nullable = false)
        private BigDecimal price;

        private LocalDateTime timestamp = LocalDateTime.now();

        @Column(nullable = false)
        private OrderStatus status;

        @OneToOne(mappedBy = "order", cascade = CascadeType.ALL)
        private OrderItem orderItem;
    }
