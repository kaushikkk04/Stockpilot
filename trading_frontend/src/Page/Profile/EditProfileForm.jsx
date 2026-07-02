import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateUserProfile } from "@/State/UserProfile/Action";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { getData } from "country-list";
import { allCountries } from "country-telephone-data";

// All countries from country-list (249 countries)
const ALL_COUNTRIES = getData();

const EditProfileForm = ({ onClose }) => {
  const dispatch = useDispatch();
  const { userProfile } = useSelector((store) => store);

  const [formData, setFormData] = useState({
    dateOfBirth: "",
    gender: "",
    country: "",
    mobileCode: "+91",
    mobile: "",
    panNumber: "",
    address: "",
    city: "",
    postcode: "",
  });

  useEffect(() => {
    if (userProfile.profile) {
      setFormData({
        dateOfBirth: userProfile.profile.dateOfBirth || "",
        gender: userProfile.profile.gender || "",
        country: userProfile.profile.country || "",
        mobileCode: userProfile.profile.mobileCode || "+91",
        mobile: userProfile.profile.mobile || "",
        panNumber: userProfile.profile.panNumber || "",
        address: userProfile.profile.address || "",
        city: userProfile.profile.city || "",
        postcode: userProfile.profile.postcode || "",
      });
    }
  }, [userProfile.profile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    await dispatch(updateUserProfile(localStorage.getItem("jwt"), formData));
    toast.success("Profile updated successfully");
    onClose();
  };

  const selectClass =
    "w-full border border-input bg-background rounded-md px-3 py-2 text-sm";

  return (
    <div className="space-y-4 py-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Date of Birth</Label>
          <Input
            name="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-1">
          <Label>Gender</Label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className={selectClass}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Mobile with country dial code — uses allCountries directly in JSX */}
        <div className="space-y-1 col-span-2">
          <Label>Mobile</Label>
          <div className="flex gap-2">
            <select
              name="mobileCode"
              value={formData.mobileCode}
              onChange={handleChange}
              className="border border-input bg-background rounded-md px-2 py-2 text-sm w-[140px] shrink-0"
            >
              {allCountries.map((c) => (
                <option key={c.iso2} value={`+${c.dialCode}`}>
                  +{c.dialCode} {c.name}
                </option>
              ))}
            </select>
            <Input
              name="mobile"
              placeholder="Mobile number"
              className="flex-1 min-w-0"
              value={formData.mobile}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Country dropdown — all 249 countries */}
        <div className="space-y-1">
          <Label>Country</Label>
          <select
            name="country"
            value={formData.country}
            onChange={handleChange}
            className={selectClass}
          >
            <option value="">Select country</option>
            {ALL_COUNTRIES.map((c) => (
              <option key={c.code} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <Label>PAN Number</Label>
          <Input
            name="panNumber"
            placeholder="PAN number"
            value={formData.panNumber}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-1">
          <Label>City</Label>
          <Input
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-1">
          <Label>Postcode</Label>
          <Input
            name="postcode"
            placeholder="Postcode"
            value={formData.postcode}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label>Address</Label>
        <Input
          name="address"
          placeholder="Full address"
          value={formData.address}
          onChange={handleChange}
        />
      </div>

      <Button
        className="w-full mt-2"
        onClick={handleSubmit}
        disabled={userProfile.loading}
      >
        {userProfile.loading ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
};

export default EditProfileForm;