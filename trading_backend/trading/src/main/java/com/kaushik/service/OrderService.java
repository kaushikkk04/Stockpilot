package com.kaushik.service;

import com.kaushik.domain.OrderType;
import com.kaushik.model.Coin;
import com.kaushik.model.Order;
import com.kaushik.model.OrderItem;
import com.kaushik.model.User;

import java.math.BigDecimal;
import java.util.List;

public interface OrderService {

    Order createOrder(User user, OrderItem orderItem, OrderType orderType, double amount);

    Order getOrderById(Long orderId) throws Exception;

    List<Order> getAllOrdersOfUser(Long userId, OrderType orderType, String assetSymbol);

    Order processOrder(Coin coin, BigDecimal quantity, double amount, OrderType orderType, User user) throws Exception;
}