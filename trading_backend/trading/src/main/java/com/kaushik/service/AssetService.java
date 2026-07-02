package com.kaushik.service;

import com.kaushik.model.Asset;
import com.kaushik.model.Coin;
import com.kaushik.model.User;

import java.math.BigDecimal;
import java.util.List;

public interface AssetService {

    Asset createAsset(User user, Coin coin, BigDecimal quantity);

    Asset getAssetById(Long assetId) throws Exception;

    Asset getAssetByUserIdAndId(Long userId, Long assetId);

    List<Asset> getUsersAssets(Long userId);

    Asset updateAsset(Long assetId, BigDecimal quantity) throws Exception;

    Asset findAssetByUserIdAndCoinId(Long userId, String coinId);

    void deleteAsset(Long assetId);
}