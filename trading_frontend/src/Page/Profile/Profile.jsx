import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VerifiedIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AccountVerificationForm from "./AccountVerificationForm";
import EditProfileForm from "./EditProfileForm";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getUserProfileDetails } from "@/State/UserProfile/Action";

const Profile = () => {
  const { auth, userProfile } = useSelector((store) => store);
  const dispatch = useDispatch();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const profile = userProfile.profile;
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);

  useEffect(() => {
    dispatch(getUserProfileDetails(localStorage.getItem("jwt")));
  }, []);

  const handleEnableTwoStepVerification = () => {
    
  };

  return (
    <div className="flex flex-col items-center mb-5 px-3 sm:px-0">
      <div className="pt-6 sm:pt-10 w-full lg:w-[60%]">
        <Card>
          <CardHeader className="pb-9">
            <div className="flex justify-between items-center gap-3">
              <CardTitle>Your Information</CardTitle>
              <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    {profile ? "Edit Profile" : "Set Up Profile"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>
                      {profile ? "Edit Profile" : "Set Up Profile"}
                    </DialogTitle>
                  </DialogHeader>
                  <EditProfileForm onClose={() => setIsEditOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="lg:flex gap-8 lg:gap-32">
              <div className="space-y-5 sm:space-y-7">
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Email:</p>
                  <p className="text-gray-500 break-words">{auth.user?.email}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Full Name:</p>
                  <p className="text-gray-500 break-words">{auth.user?.fullName}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Date of Birth:</p>
                  <p className="text-gray-500">{profile?.dateOfBirth || "—"}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Gender:</p>
                  <p className="text-gray-500">{profile?.gender || "—"}</p>
                </div>
                {/* Mobile shows code + number together */}
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Mobile:</p>
                  <p className="text-gray-500">
                    {profile?.mobile
                      ? `${profile?.mobileCode || "+91"} ${profile.mobile}`
                      : "—"}
                  </p>
                </div>
              </div>

              <div className="space-y-5 sm:space-y-7 mt-5 lg:mt-0">
                {/* Country replaces nationality, no duplicate country below */}
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Country:</p>
                  <p className="text-gray-500">{profile?.country || "—"}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">PAN Number:</p>
                  <p className="text-gray-500">{profile?.panNumber || "—"}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Address:</p>
                  <p className="text-gray-500 break-words">{profile?.address || "—"}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">City:</p>
                  <p className="text-gray-500">{profile?.city || "—"}</p>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <p className="w-full sm:w-[9rem] font-medium sm:font-normal">Postcode:</p>
                  <p className="text-gray-500">{profile?.postcode || "—"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6">
          <Card className="w-full">
            <CardHeader className="pb-7">
              <div className="flex items-center gap-3">
                <CardTitle>2 Step Verification</CardTitle>
                {auth.user?.twoFactorAuth?.enabled ? (
                  <Badge className="space-x-2 text-white bg-green-600">
                    <VerifiedIcon />
                    <span>Enabled</span>
                  </Badge>
                ) : (
                  <Badge className="bg-orange-500">Disabled</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {!auth.user?.twoFactorAuth?.enabled && (
                <Dialog
                  open={isVerificationOpen}
                  onOpenChange={setIsVerificationOpen}
                >
                  <DialogTrigger asChild>
                    <Button>Enable 2 Step Verification</Button>
                  </DialogTrigger>

                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Verify your account</DialogTitle>
                    </DialogHeader>

                    <AccountVerificationForm
                      onClose={() => setIsVerificationOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              )}

              {auth.user?.twoFactorAuth?.enabled && (
                <p className="text-sm text-green-600 font-medium">
                  Two-Factor Authentication is already enabled for your account.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;