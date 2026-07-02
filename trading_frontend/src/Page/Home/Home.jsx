import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import AssetTable from "./AssetTable";
import StockChart from "./StockChart";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { DotIcon, MessageCircle } from "lucide-react";
import { Cross1Icon } from "@radix-ui/react-icons";
import { Input } from "@/components/ui/input";
import { useDispatch, useSelector } from "react-redux";
import {
  getCoinList,
  getTop50CoinList,
  getTopGainers,
  getTopLosers,
  searchCoins,
  setHomeDisplayCoin,
} from "@/State/Coin/Action";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { sendMessage } from "@/State/Chat/Action";
import { useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";

const Home = () => {
  const [category, setCategory] = useState("all");
  const [inputValue, setInputValue] = useState();
  const [isBotRelease, setIsBotRelease] = useState(false);
  const { coin, chat } = useSelector((store) => store);
  const location = useLocation();
  const searchQuery = new URLSearchParams(location.search).get("search") || "";
  const chatContainerRef = useRef(null);
  const dispatch = useDispatch();


  const handleCategory = (value) => {
    setCategory(value);
    setPage(1);
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chat.chats, chat.loading]);

  useEffect(() => {
    const lastViewedCoin = localStorage.getItem("lastViewedCoin");

    if (lastViewedCoin) {
      dispatch(
        setHomeDisplayCoin({
          coinId: lastViewedCoin,
          jwt: localStorage.getItem("jwt"),
        }),
      );
    } else {
      dispatch(getTopGainers());
    }
  }, [dispatch]);

  useEffect(() => {
    if (!localStorage.getItem("lastViewedCoin") && coin.topGainers.length > 0) {
      dispatch(
        setHomeDisplayCoin({
          coinId: coin.topGainers[0].id,
          jwt: localStorage.getItem("jwt"),
        }),
      );
    }
  }, [coin.topGainers, dispatch]);

  const filterCoins = (coins) => {
    if (!searchQuery.trim()) return coins;
    return coins?.filter(
      (coin) =>
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  };

  const handleBotRelease = () => setIsBotRelease(!isBotRelease);

  const handleChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter" && inputValue?.trim()) {
      dispatch(
        sendMessage({
          message: inputValue,
        }),
      );

      setInputValue("");
    }
  };

  useEffect(() => {
    if (category === "top50") {
      dispatch(getTop50CoinList());
    }

    if (category === "topGainers") {
      dispatch(getTopGainers());
    }

    if (category === "topLosers") {
      dispatch(getTopLosers());
    }
  }, [category]);


  const [page, setPage] = useState(1);

  const getPageNumbers = () => {
    return [page - 2, page - 1, page, page + 1, page + 2].filter(
      (num) => num > 0,
    );
  };

  useEffect(() => {
    if (searchQuery.trim()) {
      dispatch(searchCoins(searchQuery));
    } else {
      dispatch(getCoinList(page));
    }
  }, [page, searchQuery]);

  const top50CoinsPerPage = 10;

  const top50StartIndex = (page - 1) * top50CoinsPerPage;

  const top50PaginatedCoins = coin.top50.slice(
    top50StartIndex,
    top50StartIndex + top50CoinsPerPage,
  );

  return (
    <div className="relative">
      <div className="lg:flex">
        <div className="lg:w-[50%] lg:border-r">
          <div className="p-3 flex items-center gap-2 sm:gap-4 flex-wrap">
            <Button
              onClick={() => handleCategory("all")}
              variant={category == "all" ? "default" : "outline"}
              className="rounded-full"
            >
              All
            </Button>

            <Button
              onClick={() => handleCategory("top50")}
              variant={category == "top50" ? "default" : "outline"}
              className="rounded-full"
            >
              Top 50
            </Button>

            <Button
              onClick={() => handleCategory("topGainers")}
              variant={category == "topGainers" ? "default" : "outline"}
              className="rounded-full"
            >
              Top Gainers
            </Button>

            <Button
              onClick={() => handleCategory("topLosers")}
              variant={category == "topLosers" ? "default" : "outline"}
              className="rounded-full"
            >
              Top Losers
            </Button>
          </div>
          {coin.loading ? (
            <div className="flex justify-center items-center h-[400px]">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
            </div>
          ) : (
            <AssetTable
              coin={
                category === "all"
                  ? filterCoins(coin.coinList)
                  : category === "top50"
                    ? filterCoins(top50PaginatedCoins)
                    : category === "topGainers"
                      ? filterCoins(coin.topGainers)
                      : category === "topLosers"
                        ? filterCoins(coin.topLosers)
                        : []
              }
              category={category}
            />
          )}
          <div>
            {(category === "all" || category === "top50") && (
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (page > 1) setPage(page - 1);
                      }}
                    />
                  </PaginationItem>
                  {getPageNumbers().map((num) => (
                    <PaginationItem key={num}>
                      <PaginationLink
                        href="#"
                        isActive={page === num}
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(num);
                        }}
                      >
                        {num}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setPage(page + 1);
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </div>
        <div className="hidden lg:block lg:w-[50%] p-5">
          {coin.homeDisplayCoin && (
            <StockChart coinId={coin.homeDisplayCoin.id} />
          )}

          <div className="flex gap-5 items-center">
            <div>
              <Avatar>
                <AvatarImage src={coin.homeDisplayCoin?.image?.large} />
              </Avatar>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p>{coin.homeDisplayCoin?.symbol?.toUpperCase()}</p>
                <DotIcon className="text-gray-400" />
                <p className="text-gray-400">{coin.homeDisplayCoin?.name}</p>
              </div>
              <div className="flex items-end gap-2">
                <p className="text-xl font-bold">
                  ${coin.homeDisplayCoin?.market_data?.current_price?.usd}
                </p>
                <p className="text-red-600">
                  <span>
                    {coin.homeDisplayCoin?.market_data?.market_cap_change_24h}
                  </span>

                  <span>
                    (
                    {
                      coin.homeDisplayCoin?.market_data
                        ?.market_cap_change_percentage_24h
                    }
                    %)
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
        {isBotRelease && (
          <div className="rounded-2xl w-[88vw] max-w-[22rem] md:w-[26rem] h-[70vh] sm:h-[75vh] bg-slate-950 border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center px-5 py-4 bg-slate-900 border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center">
                  <MessageCircle size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Crypto Assistant</p>
                </div>
              </div>
              <Button
                onClick={handleBotRelease}
                variant="ghost"
                size="icon"
                className="text-slate-400 hover:text-white"
              >
                <Cross1Icon />
              </Button>
            </div>

            {/* Messages */}
            <div
              ref={chatContainerRef}
              className="flex-1 flex flex-col overflow-y-auto gap-4 px-4 py-4"
            >
              {/* Welcome message */}
              <div className="flex items-start gap-2">
                <div className="h-7 w-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-1">
                  <MessageCircle size={13} className="text-white" />
                </div>
                <div className="bg-slate-800 rounded-2xl rounded-tl-none px-4 py-3 max-w-[80%]">
                  <p className="text-sm font-medium text-white">
                    Hey there! 👋
                  </p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    I'm your crypto assistant. Ask me anything about prices,
                    market trends or coin details.
                  </p>
                </div>
              </div>

              {/* Chat messages */}
              {chat?.chats.map((item, i) => (
                <div key={i} className="flex flex-col gap-3">
                  {/* User message */}
                  <div className="flex justify-end">
                    <div className="bg-blue-600 text-white rounded-2xl rounded-tr-none px-4 py-2 max-w-[80%]">
                      <p className="text-sm">{item.question}</p>
                    </div>
                  </div>

                  {/* Bot message */}
                  <div className="flex items-start gap-2">
                    <div className="h-7 w-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-1">
                      <MessageCircle size={13} className="text-white" />
                    </div>
                    <div className="bg-slate-800 rounded-2xl rounded-tl-none px-4 py-3 max-w-[80%]">
                      <div className="text-sm text-slate-200 leading-relaxed prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown>{item.answer}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {chat.loading && (
                <div className="flex items-start gap-2">
                  <div className="h-7 w-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <MessageCircle size={13} className="text-white" />
                  </div>
                  <div className="bg-slate-800 rounded-2xl px-4 py-3">
                    <p className="text-sm text-slate-400">Thinking...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="px-4 py-3 bg-slate-900 border-t border-slate-700">
              <div className="flex items-center gap-2 bg-slate-800 rounded-xl px-3 py-2 pr-2">
                <Input
                  type="text"
                  className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-slate-500 text-white py-1"
                  placeholder="Ask about any crypto..."
                  onChange={handleChange}
                  value={inputValue}
                  onKeyPress={handleKeyPress}
                />
                <button
                  onClick={() => {
                    if (inputValue?.trim()) {
                      dispatch(sendMessage({ message: inputValue }));
                      setInputValue("");
                    }
                  }}
                  className="h-7 w-7 rounded-lg bg-blue-600 hover:bg-blue-500 flex items-center justify-center shrink-0 transition-colors ml-1"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-3.5 h-3.5 text-white"
                  >
                    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-slate-500 text-center mt-2">
                Powered by AI · Crypto data from CoinGecko
              </p>
            </div>
          </div>
        )}

        {/* Toggle button */}
        <Button
          onClick={handleBotRelease}
          className="h-12 px-5 gap-2 rounded-full bg-blue-600 hover:bg-blue-500 shadow-lg"
        >
          <MessageCircle size={20} className="text-white" />
          <span className="font-medium">Crypto AI</span>
        </Button>
      </section>
    </div>
  );
};

export default Home;