package com.kaushik.service.impl;

import com.kaushik.domain.OrderStatus;
import com.kaushik.domain.OrderType;
import com.kaushik.model.*;
import com.kaushik.repository.OrderItemRepository;
import com.kaushik.repository.OrderRepository;
import com.kaushik.service.AssetService;
import com.kaushik.service.OrderService;
import com.kaushik.service.WalletService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private WalletService walletService;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private AssetService assetService;

    @Override
    public Order createOrder(User user, OrderItem orderItem, OrderType orderType, double amount) {

        Order order = new Order();
        order.setUser(user);
        order.setOrderItem(orderItem);
        order.setOrderType(orderType);
        order.setPrice(BigDecimal.valueOf(amount));
        order.setTimestamp(LocalDateTime.now());
        order.setStatus(OrderStatus.PENDING);

        return orderRepository.save(order);
    }

    @Override
    public Order getOrderById(Long orderId) throws Exception {
        return orderRepository.findById(orderId).orElseThrow(() -> new Exception("Order not found."));
    }

    @Override
    public List<Order> getAllOrdersOfUser(Long userId, OrderType orderType, String assetSymbol) {
        return orderRepository.findByUserId(userId);
    }

    @Override
    @Transactional
    public Order processOrder(Coin coin, BigDecimal quantity, double amount, OrderType orderType, User user) throws Exception {

        if (orderType.equals(OrderType.BUY)) {
            return buyAsset(coin, quantity, amount, user);
        } else if (orderType.equals(OrderType.SELL)) {
            return sellAsset(coin, quantity, amount, user);
        }
        throw new Exception("Invalid Order type.");
    }

    private OrderItem createOrderItem(Coin coin, BigDecimal quantity, BigDecimal buyPrice, BigDecimal sellPrice) {

        OrderItem orderItem = new OrderItem();
        orderItem.setCoin(coin);
        orderItem.setQuantity(quantity);
        orderItem.setBuyPrice(buyPrice);
        orderItem.setSellPrice(sellPrice);

        return orderItemRepository.save(orderItem);
    }

    @Transactional
    public Order buyAsset(Coin coin, BigDecimal quantity, double amount, User user) throws Exception {
        if (quantity.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Quantity should be greater than Zero.");
        }

        BigDecimal buyPrice = BigDecimal.valueOf(coin.getCurrentPrice());
        OrderItem orderItem = createOrderItem(coin, quantity, buyPrice, BigDecimal.ZERO);

        Order order = createOrder(user, orderItem, OrderType.BUY, amount);
        orderItem.setOrder(order);
        orderItemRepository.save(orderItem);

        walletService.payOrderPayment(order, user);
        order.setStatus(OrderStatus.SUCCESS);
        order.setOrderType(OrderType.BUY);

        Order savedOrder = orderRepository.save(order);

        // create asset
        Asset oldAsset = assetService.findAssetByUserIdAndCoinId(order.getUser().getId(), order.getOrderItem().getCoin().getId());
        if (oldAsset == null) {
            assetService.createAsset(user, orderItem.getCoin(), orderItem.getQuantity());
        } else {
            assetService.updateAsset(oldAsset.getId(), quantity);
        }

        return savedOrder;
    }

    @Transactional
    public Order sellAsset(Coin coin, BigDecimal quantity, double amount, User user) throws Exception {
        if (quantity.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Quantity should be greater than Zero.");
        }

        Asset assetToSell = assetService.findAssetByUserIdAndCoinId(user.getId(), coin.getId());

        if (assetToSell == null) {
            throw new Exception("Asset not found.");
        }

        BigDecimal buyPrice = assetToSell.getBuyPrice();
        BigDecimal sellPrice = BigDecimal.valueOf(coin.getCurrentPrice());

        OrderItem orderItem = createOrderItem(coin, quantity, buyPrice, sellPrice);
        Order order = createOrder(user, orderItem, OrderType.SELL, amount);
        orderItem.setOrder(order);
        orderItemRepository.save(orderItem);

        if (assetToSell.getQuantity().compareTo(quantity) < 0) {
            throw new Exception("Insufficient Quantity to sell.");
        }

        order.setStatus(OrderStatus.SUCCESS);
        order.setOrderType(OrderType.SELL);

        Order savedOrder = orderRepository.save(order);
        walletService.payOrderPayment(order, user);
        Asset updatedAsset = assetService.updateAsset(assetToSell.getId(), quantity.negate());

        BigDecimal remainingValue = updatedAsset.getQuantity().multiply(sellPrice);
        if (remainingValue.compareTo(BigDecimal.ONE) <= 0) {
            assetService.deleteAsset(updatedAsset.getId());
        }

        return savedOrder;
    }
}