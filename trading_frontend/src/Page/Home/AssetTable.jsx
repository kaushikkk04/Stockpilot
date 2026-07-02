import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useNavigate } from "react-router-dom";

const AssetTable = ({ coin, category }) => {
  const navigate = useNavigate();

  return (
    <div>
      <ScrollArea className={"h-[73vh] w-full"}>
        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[220px]">Coin</TableHead>
              <TableHead className="w-[100px]">Symbol</TableHead>
              <TableHead className="w-[140px]">Price</TableHead>
              <TableHead className="w-[180px]">Market Cap</TableHead>
              <TableHead className="w-[180px]">Price Change % (24h)</TableHead>
              <TableHead className="w-[180px]">Volume</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {coin?.map((item) => (
              <TableRow key={item.id}>
                <TableCell
                  onClick={() => navigate(`/market/${item.id}`)}
                  className="font-medium flex items-center gap-2 cursor-pointer"
                >
                  <Avatar className="-z-50">
                    <AvatarImage src={item.image} />
                  </Avatar>
                  <span>{item.name}</span>
                </TableCell>

                <TableCell>{item.symbol.toUpperCase()}</TableCell>

                <TableCell>${item.current_price.toLocaleString()}</TableCell>

                <TableCell>${item.market_cap.toLocaleString()}</TableCell>

                <TableCell
                  className={
                    item.price_change_percentage_24h >= 0
                      ? "text-green-500 font-semibold"
                      : "text-red-500 font-semibold"
                  }
                >
                  {item.price_change_percentage_24h?.toFixed(5)}%
                </TableCell>

                <TableCell>${item.total_volume.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};

export default AssetTable;
