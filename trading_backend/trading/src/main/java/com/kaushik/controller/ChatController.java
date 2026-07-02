package com.kaushik.controller;
import com.kaushik.chat.QueryClassifier;
import com.kaushik.chat.QueryType;
import com.kaushik.model.Coin;
import com.kaushik.request.ChatRequest;
import com.kaushik.response.ChatResponse;
import com.kaushik.service.CoinService;
import com.kaushik.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private CoinService coinService;

    @Autowired
    private QueryClassifier queryClassifier;

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) throws Exception {

        String userMessage = request.getMessage();
        ChatResponse response = new ChatResponse();
        String extracted = geminiService.extractCoin(userMessage);
        String coinId = null;
        List<String> coinIds = new ArrayList<>();

        if (!extracted.equalsIgnoreCase("NONE")) {
            coinId = coinService.findCoinId(extracted);
            if (coinId != null) coinIds.add(coinId);
        }

        try {

            if (coinId == null) {
                String msg = userMessage.toLowerCase();

                if (msg.contains("coin")
                                || msg.contains("crypto")
                                || msg.contains("token")
                                || msg.contains("btc")
                                || msg.contains("eth")
                                || msg.contains("price")
                                || msg.contains("market cap")
                                || msg.contains("buy")
                                || msg.contains("sell")
                                || msg.contains("hold")
                                || msg.contains("invest")
                                || msg.contains("worth")
                                || msg.contains("value")
                                || msg.contains("rank")
                                || msg.contains("volume")
                ) {

                    String correctedCoin = geminiService.extractCoin(userMessage);

                    if (!correctedCoin.equalsIgnoreCase("NONE")) {
                        coinId = coinService.findCoinId(correctedCoin);
                    }
                }
            }

            if (coinId == null) {
                String aiResponse = geminiService.getResponse(userMessage);
                response.setResponse(aiResponse);
                return ResponseEntity.ok(response);
            }
            coinService.getCoinDetails(coinId);
            Coin coin = coinService.findById(coinId);
            QueryType queryType = queryClassifier.classify(userMessage);

            boolean comparisonQuery = userMessage.toLowerCase().contains("compare")
                            || userMessage.toLowerCase().contains("vs")
                            || userMessage.toLowerCase().contains("versus");

            if (comparisonQuery && coinIds.size() >= 2) {

                String comparisonPrompt = buildComparisonPrompt(coinIds, userMessage);
                String aiResponse = geminiService.getResponse(comparisonPrompt);
                response.setResponse(aiResponse);
                return ResponseEntity.ok(response);
            }


            if (queryType == QueryType.DATA) {

                response.setResponse(buildDataResponse(coin, userMessage));
                return ResponseEntity.ok(response);
            }


            String prompt = """
                    You are a cryptocurrency assistant.
                    
                    Rules:
                    1. Use ONLY the live cryptocurrency data provided below.
                    2. Do not invent prices or market statistics.
                    3. Do not provide financial advice.
                    4. Give educational analysis only.
                    5. Keep answers clear and concise.
                    6. Format your response using markdown.
                    
                    Live Cryptocurrency Data:
                    
                    Name: %s
                    Symbol: %s
                    Current Price: $%s
                    Market Cap: %s
                    Market Rank: %s
                    24 Hour Change: %s%%
                    24 Hour High: $%s
                    24 Hour Low: $%s
                    
                    User Question:
                    %s
                    """
                    .formatted(
                            coin.getName(),
                            coin.getSymbol(),
                            coin.getCurrentPrice(),
                            coin.getMarketCap(),
                            coin.getMarketCapRank(),
                            coin.getPriceChangePercentage24h(),
                            coin.getHigh24h(),
                            coin.getLow24h(),
                            userMessage
                    );

            String aiResponse = geminiService.getResponse(prompt);
            response.setResponse(aiResponse);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.setResponse("AI assistant is temporarily unavailable. Please try again later.");
            return ResponseEntity.ok(response);
        }
    }

    private String detectCoinId(String message) throws Exception {

        message = message.toLowerCase().replaceAll("[^a-z0-9 ]", "");
        String[] words = message.split("\\s+");

        for (String word : words) {
            if (STOP_WORDS.contains(word)) {
                continue;
            }


            String coinId = coinService.findCoinId(word);


            if (coinId != null) {
                return coinId;
            }
        }
        return null;
    }

    private static final Set<String> STOP_WORDS = Set.of(
            "what",
            "is",
            "the",
            "a",
            "an",
            "of",
            "about",
            "should",
            "i",
            "buy",
            "tell",
            "me",
            "price",
            "current",
            "market",
            "cap",
            "rank",

            "compare",
            "vs",
            "versus",
            "and",
            "or",
            "between",
            "with",
            "to"
    );

    private String buildDataResponse(Coin coin, String userMessage) {

        String msg = userMessage.toLowerCase();

        if (msg.contains("price") || msg.contains("value") || msg.contains("worth") || msg.contains("cost")) {
            return "**" + coin.getName() + "** current price is **$" + coin.getCurrentPrice() + "**";
        }

        if (msg.contains("market cap")) {
            return "**" + coin.getName() + "** market cap is **" + coin.getMarketCap() + "**";
        }

        if (msg.contains("rank") || msg.contains("position")) {
            return "**" + coin.getName() + "** is ranked **#" + coin.getMarketCapRank() + "**";
        }

        if (msg.contains("volume")) {
            return "**" + coin.getName() + "** 24h volume is **" + coin.getTotalVolume() + "**";
        }

        if (msg.contains("high") || msg.contains("highest")) {
            return "**" + coin.getName() + "** 24h high is **$" + coin.getHigh24h() + "**";
        }

        if (msg.contains("low") || msg.contains("lowest")) {
            return "**" + coin.getName() + "** 24h low is **$" + coin.getLow24h() + "**";
        }

        if (msg.contains("symbol") || msg.contains("ticker")) {
            return "**" + coin.getName() + "** symbol is **" + coin.getSymbol().toUpperCase() + "**";
        }

        if (msg.contains("supply")) {
            return "**" + coin.getName() + "** total supply is **" + coin.getTotalSupply() + "**";
        }

        if (msg.contains("24h") || msg.contains("change")) {
            return "**" + coin.getName() + "** 24h change is **" + coin.getPriceChangePercentage24h() + "%**";
        }

        // default - full table when no specific field asked
        return "## " + coin.getName() + "\n\n" +
                "| Metric | Value |\n" +
                "|--------|-------|\n" +
                "| 💰 Price | $" + coin.getCurrentPrice() + " |\n" +
                "| 📊 Market Cap | " + coin.getMarketCap() + " |\n" +
                "| 🏆 Rank | #" + coin.getMarketCapRank() + " |\n" +
                "| 📈 24h Change | " + coin.getPriceChangePercentage24h() + "% |\n" +
                "| ⬆️ 24h High | $" + coin.getHigh24h() + " |\n" +
                "| ⬇️ 24h Low | $" + coin.getLow24h() + " |";
    }

    private List<String> detectCoinIds(String message) throws Exception {

        List<String> coinIds = new ArrayList<>();
        message = message.toLowerCase().replaceAll("[^a-z0-9 ]", "");
        String[] words = message.split("\\s+");

        for (String word : words) {

            if (STOP_WORDS.contains(word)) {
                continue;
            }

            String coinId = coinService.findCoinId(word);

            if (coinId != null && !coinIds.contains(coinId)) {
                coinIds.add(coinId);
            }
        }
        return coinIds;
    }


    private String buildComparisonPrompt(List<String> coinIds, String userMessage) throws Exception {

        StringBuilder data = new StringBuilder();

        for (String coinId : coinIds) {
            coinService.getCoinDetails(coinId);
            Coin coin = coinService.findById(coinId);

            data.append(
                    """
                            Name: %s
                            Symbol: %s
                            Current Price: $%s
                            Market Cap: %s
                            Market Rank: %s
                            24h Change: %s%%
                            
                            """
                            .formatted(
                                    coin.getName(),
                                    coin.getSymbol(),
                                    coin.getCurrentPrice(),
                                    coin.getMarketCap(),
                                    coin.getMarketCapRank(),
                                    coin.getPriceChangePercentage24h()
                            )
            );
        }

        return """
                You are a cryptocurrency assistant.
                
                Compare the following cryptocurrencies
                using ONLY the provided live data.
                
                %s
                
                User Question:
                %s
                """
                .formatted(data, userMessage);
    }

    @GetMapping("/extract")
    public String extractCoin(@RequestParam String message) throws Exception {
        return geminiService.extractCoin(message);
    }

    @GetMapping("/coins")
    public List<String> detectCoins(@RequestParam String message) throws Exception {
        return detectCoinIds(message);
    }
}