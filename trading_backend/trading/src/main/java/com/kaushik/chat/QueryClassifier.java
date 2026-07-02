package com.kaushik.chat;

import org.springframework.stereotype.Component;

@Component
public class QueryClassifier {

    public com.kaushik.chat.QueryType classify(String message){

        String msg = message.toLowerCase();

        if(
                msg.contains("price")
                        || msg.contains("value")
                        || msg.contains("worth")
                        || msg.contains("cost")

                        || msg.contains("market cap")

                        || msg.contains("rank")
                        || msg.contains("position")

                        || msg.contains("volume")

                        || msg.contains("24h")

                        || msg.contains("high")
                        || msg.contains("highest")

                        || msg.contains("low")
                        || msg.contains("lowest")

                        || msg.contains("supply")
                        || msg.contains("total supply")

                        || msg.contains("symbol")
                        || msg.contains("ticker")

                        || msg.contains("change")
                        || msg.contains("ath")        // all time high
                        || msg.contains("atl")        // all time low
                        || msg.contains("circulating")
                        || msg.contains("dominance")
        ){
            return com.kaushik.chat.QueryType.DATA;
        }

        return com.kaushik.chat.QueryType.ANALYSIS;
    }
}