import { AvatarImage, Avatar} from "@/components/ui/avatar";
import Sidebar from "./Sidebar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DragHandleHorizontalIcon,
  MagnifyingGlassIcon,
} from "@radix-ui/react-icons";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import ProfileDropdown from "./ProfileDropdown";
const Navbar = () => {
  const { auth } = useSelector((store) => store);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  return (
    <div className="px-2 py-3 border-b z-50 bg-background bg-opacity-0 sticky top-0 left-0 right-0 flex justify-between items-center gap-2">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <Sheet>
          <SheetTrigger>
            <button
              variant="ghost"
              size="icon"
              className="rounded-full h-10 w-10 sm:h-11 sm:w-11 shrink-0"
            >
              <DragHandleHorizontalIcon className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>
          </SheetTrigger>
          <SheetContent
            className="w-72 max-w-[85vw] border-r-0 flex flex-col justify-center"
            side="left"
          >
            <SheetHeader>
              <SheetTitle>
                <div className="text-2xl sm:text-3xl flex justify-center items-center gap-1">
                  <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                    <AvatarImage
                      src="https://cryptologos.cc/logos/bitcoin-sv-bsv-logo.png"
                      alt="logo"
                    />
                  </Avatar>
                  <div>
                    <span className="font-bold text-orange-700">Stock</span>
                    <span>Pilot</span>
                  </div>
                </div>
              </SheetTitle>
            </SheetHeader>
            <Sidebar />
          </SheetContent>
        </Sheet>

        <p className="text-sm lg:text-base cursor-pointer shrink-0 hidden xs:block sm:block">Stock Pilot</p>

        {location.pathname === "/" && (
          <div className="ml-1 sm:ml-9 flex items-center gap-2 border rounded-md px-3 py-1 min-w-0 flex-1 sm:flex-initial">
            <MagnifyingGlassIcon className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search coins..."
              onChange={(e) => {
                const params = new URLSearchParams(location.search);
                params.set("search", e.target.value);
                navigate(`?${params.toString()}`, { replace: true });
              }}
              className="bg-background outline-none text-sm w-full sm:w-48 min-w-0"
            />
          </div>
        )}
      </div>

      <ProfileDropdown />
    </div>
  );
};

export default Navbar;