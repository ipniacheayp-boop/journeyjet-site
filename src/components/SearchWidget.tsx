import { useLanguage } from "@/hooks/useLanguage";
import { useState } from "react";
import { toast } from "sonner";
import { Calendar, MapPin, Users, Search, Plane, Hotel, Car, Ship } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useNavigate } from "react-router-dom";
import AirportDropdown from "@/components/AirportDropdown";
import PlacesLocationInput from "@/components/PlacesLocationInput";
import { useSearchParams } from "react-router-dom";
import { useEffect } from "react";

const airportMap: Record<string, string> = {
  ATL: "ATL",
  LAS: "LAS",
  LAX: "LAX",
  ORD: "ORD",
  YYC: "YYC",
  YXX: "YXX",
  FLL: "FLL",
  PHX: "PHX",
  YWG: "YWG",
  YYZ: "YYZ",
  YVR: "YVR",
  CLE: "CLE",
  COS: "COS",
  DFW: "DFW",
  MCO: "MCO",
};

interface SearchWidgetProps {
  defaultTab?: string;
  isAgentBooking?: boolean;
  agentId?: string;
}

const SearchWidget = ({ defaultTab = "flights", isAgentBooking = false, agentId }: SearchWidgetProps) => {
  const { tText } = useLanguage();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchType, setSearchType] = useState(defaultTab);

  // Flight state
  const [tripType, setTripType] = useState("round-trip");
  const [flightOrigin, setFlightOrigin] = useState("");
  const [flightOriginCode, setFlightOriginCode] = useState("");
  const [flightDestination, setFlightDestination] = useState("");
  const [flightDestinationCode, setFlightDestinationCode] = useState("");
  const today = new Date().toISOString().split("T")[0];
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [childrenCount, setChildrenCount] = useState("0");
  const [infantsCount, setInfantsCount] = useState("0");
  const [cabinClass, setCabinClass] = useState("ECONOMY");


  // Hotel state
  const [cityCode, setCityCode] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [hotelGuests, setHotelGuests] = useState("2");
  const [rooms, setRooms] = useState("1");

  // Car state
  const [pickUpLocation, setPickUpLocation] = useState("");
  const [pickUpLocationCode, setPickUpLocationCode] = useState("");
  const [pickUpDate, setPickUpDate] = useState("");
  const [dropOffDate, setDropOffDate] = useState("");
  const [driverAge, setDriverAge] = useState("30");

  // Cruise state
  const [cruiseOrigin, setCruiseOrigin] = useState("");
  const [cruiseDestination, setCruiseDestination] = useState("");
  const [cruiseDate, setCruiseDate] = useState("");
  const [cruisePassengers, setCruisePassengers] = useState("2");

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Field order for focusing the first invalid field after submit.
  const fieldIds: Record<string, string> = {
    origin: "flight-origin",
    destination: "flight-destination",
    departDate: "depart-date",
    returnDate: "return-date",
    cityCode: "city-code",
    checkInDate: "check-in",
    checkOutDate: "check-out",
  };
  const focusFirstInvalid = (errs: Record<string, string>) => {
    const first = Object.keys(fieldIds).find((k) => errs[k]);
    if (first) requestAnimationFrame(() => document.getElementById(fieldIds[first])?.focus());
  };
  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  const errorProps = (key: string) => ({
    "aria-invalid": !!errors[key] || undefined,
    "aria-describedby": errors[key] ? `${fieldIds[key]}-error` : undefined,
  });
  const renderError = (field: string) =>
    errors[field] ? (
      <p id={`${fieldIds[field]}-error`} className="text-xs text-destructive">
        {tText(errors[field])}
      </p>
    ) : null;

  const validateFlightForm = () => {
    const newErrors: Record<string, string> = {};
    if (!flightOrigin.trim()) newErrors.origin = "Please enter a departure city or airport.";
    if (!flightDestination.trim()) newErrors.destination = "Please enter a destination city or airport.";
    // Origin and destination must differ
    const originKey = (flightOriginCode || flightOrigin).trim().toUpperCase();
    const destinationKey = (flightDestinationCode || flightDestination).trim().toUpperCase();
    if (originKey && destinationKey && originKey === destinationKey) {
      newErrors.destination = "You cannot enter the same city or airport for both From and To";
    }
    if (!departDate) newErrors.departDate = "Please select a departure date.";
    // Prevent past dates
    if (departDate && departDate < today) newErrors.departDate = "Departure date cannot be in the past";
    if (tripType === "round-trip" && !returnDate) newErrors.returnDate = "Please select a return date.";
    if (tripType === "round-trip" && departDate && returnDate && new Date(returnDate) < new Date(departDate)) {
      newErrors.returnDate = "Departure date cannot be later than return date.";
    }
    setErrors(newErrors);
    focusFirstInvalid(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const validateHotelForm = () => {
    const newErrors: Record<string, string> = {};
    if (!cityCode.trim()) newErrors.cityCode = "Please select a hotel destination.";
    if (!checkInDate) newErrors.checkInDate = "Please select a check-in date.";
    if (!checkOutDate) newErrors.checkOutDate = "Please select a check-out date.";
    if (checkInDate && checkInDate < today) newErrors.checkInDate = "Check-in date cannot be in the past";
    if (checkInDate && checkOutDate && new Date(checkOutDate) <= new Date(checkInDate)) {
      newErrors.checkOutDate = "Check-out date must be after check-in date.";
    }
    setErrors(newErrors);
    focusFirstInvalid(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateCarForm = () => {
    const newErrors: Record<string, string> = {};
    if (!pickUpLocation.trim()) newErrors.pickUpLocation = "Pick-up location is required";
    if (!pickUpDate) newErrors.pickUpDate = "Pick-up date is required";
    if (!dropOffDate) newErrors.dropOffDate = "Drop-off date is required";
    if (pickUpDate && dropOffDate && new Date(dropOffDate) <= new Date(pickUpDate)) {
      newErrors.dropOffDate = "Drop-off must be after pick-up";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFlightSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateFlightForm()) {
      toast.success(tText("Searching for flights..."));
      const origin = (flightOriginCode || flightOrigin).trim().toUpperCase();
      const destination = (flightDestinationCode || flightDestination).trim().toUpperCase();
      const params = new URLSearchParams({
        type: "flights",
        originLocationCode: origin,
        destinationLocationCode: destination,
        departureDate: departDate,
        ...(tripType === "round-trip" && { returnDate }),
        adults: passengers,
        children: childrenCount,
        infants: infantsCount,
        travelClass: cabinClass,

        ...(isAgentBooking && agentId && { agentId }),
      });
      navigate(`/search-results?${params.toString()}`);
    } else {
      toast.error(tText("Please fix the errors in the form"));
    }
  };

  const handleHotelSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateHotelForm()) {
      toast.success(tText("Searching for hotels..."));
      const params = new URLSearchParams({
        type: "hotels",
        cityCode: cityCode,
        checkInDate,
        checkOutDate,
        adults: hotelGuests,
        roomQuantity: rooms,
        ...(isAgentBooking && agentId && { agentId }),
      });
      navigate(`/search-results?${params.toString()}`);
    } else {
      toast.error(tText("Please fix the errors in the form"));
    }
  };

  const handleCarSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateCarForm()) {
      toast.success(tText("Searching for cars..."));
      const pickUp = (pickUpLocationCode || pickUpLocation).trim().toUpperCase();
      const params = new URLSearchParams({
        type: "cars",
        pickUpLocationCode: pickUp,
        pickUpDate,
        dropOffDate,
        driverAge,
        ...(isAgentBooking && agentId && { agentId }),
      });
      navigate(`/search-results?${params.toString()}`);
    } else {
      toast.error(tText("Please fix the errors in the form"));
    }
  };

  const handleCruiseSearch = (e: React.FormEvent) => {
    e.preventDefault();
    toast.info(tText("Cruise search coming soon! Check our deals page for cruise offers."));
    navigate("/deals");
  };

  useEffect(() => {
    const type = searchParams.get("type");

    // Switch tab
    if (type === "hotels") setSearchType("hotels");
    if (type === "flights") setSearchType("flights");
    if (type === "cars") setSearchType("cars");

    // Hotels → autofill city only (clean URLs: /hotels?cityCode=… without ?type=)
    const city = searchParams.get("city") || searchParams.get("cityCode");
    if (city) {
      setCityCode(city);
      setCheckInDate("");
      setCheckOutDate("");
      if (!type && defaultTab === "hotels") setSearchType("hotels");
    }

    // Flights → autofill from & to only
    const origin = searchParams.get("originLocationCode");
    const destination = searchParams.get("destinationLocationCode");

    if (origin) {
      setFlightOrigin(airportMap[origin] || origin);
      setFlightOriginCode(origin);
      setDepartDate("");
      setReturnDate("");
    }

    if (destination) {
      setFlightDestination(airportMap[destination] || destination);
      setFlightDestinationCode(destination);
    }
    // Auto scroll to widget (homepage / legacy query URLs)
    if (type === "hotels" || type === "flights" || type === "cars") {
      setTimeout(() => {
        document.getElementById("search-widget")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  }, [searchParams, defaultTab]);

  return (
    <div className="w-full">
      <Tabs value={searchType} onValueChange={setSearchType} className="w-full">
        {/* Tab Bar */}
        <TabsList className="grid w-full grid-cols-4 mb-5 h-12 bg-muted rounded-xl p-1 gap-1">
          <TabsTrigger
            value="flights"
            aria-label={tText("Flights")}
            className="search-tab-trigger search-tab-flights flex items-center gap-2 rounded-lg h-10 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm text-muted-foreground"
          >
            <Plane className="tab-icon w-4 h-4" />
            <span className="hidden sm:inline">{tText("Flights")}</span>
          </TabsTrigger>
          <TabsTrigger
            value="hotels"
            aria-label={tText("Hotels")}
            className="search-tab-trigger search-tab-hotels flex items-center gap-2 rounded-lg h-10 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm text-muted-foreground"
          >
            <Hotel className="tab-icon w-4 h-4" />
            <span className="hidden sm:inline">{tText("Hotels")}</span>
          </TabsTrigger>
          <TabsTrigger
            value="cars"
            aria-label={tText("Cars")}
            className="search-tab-trigger search-tab-cars flex items-center gap-2 rounded-lg h-10 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm text-muted-foreground"
          >
            <Car className="car-tab-icon w-4 h-4" />
            <span className="hidden sm:inline">{tText("Cars")}</span>
          </TabsTrigger>
          <TabsTrigger
            value="cruise"
            aria-label={tText("Cruise")}
            className="search-tab-trigger search-tab-cruise flex items-center gap-2 rounded-lg h-10 text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm text-muted-foreground"
          >
            <Ship className="tab-icon w-4 h-4" />
            <span className="hidden sm:inline">{tText("Cruise")}</span>
          </TabsTrigger>
        </TabsList>

        {/* ── FLIGHTS TAB ── */}
        <TabsContent value="flights" className="space-y-4">
          {/* Trip type selector */}
          <RadioGroup value={tripType} onValueChange={setTripType} className="flex gap-4">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="round-trip" id="round-trip" className="h-4 w-4" />
              <Label htmlFor="round-trip" className="cursor-pointer text-sm font-medium">
                {tText("Round Trip")}</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="one-way" id="one-way" className="h-4 w-4" />
              <Label htmlFor="one-way" className="cursor-pointer text-sm font-medium">
                {tText("One Way")}</Label>
            </div>
          </RadioGroup>

          <form onSubmit={handleFlightSearch} noValidate aria-label={tText("Flight search")} className="space-y-3">
            {/* Row 1: Origin / Destination / Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="flight-origin"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("From")}</Label>
                <AirportDropdown
                  value={flightOrigin}
                  onChange={(value, iataCode) => {
                    setFlightOrigin(value);
                    setFlightOriginCode(iataCode);
                    clearError("origin");
                  }}
                  id="flight-origin"
                  required
                  listLabel={tText("Departure airport suggestions")}
                  {...errorProps("origin")}
                  placeholder={tText("City or airport")}
                  className={`pl-10 px-2 py-1 rounded-lg border border-input bg-background text-foreground h-11 ${errors.origin ? "border-destructive" : ""}`}
                />
                {renderError("origin")}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="flight-destination"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("To")}</Label>
                <AirportDropdown
                  value={flightDestination}
                  onChange={(value, iataCode) => {
                    setFlightDestination(value);
                    setFlightDestinationCode(iataCode);
                    clearError("destination");
                  }}
                  id="flight-destination"
                  required
                  listLabel={tText("Destination airport suggestions")}
                  {...errorProps("destination")}
                  placeholder={tText("City or airport")}
                  className={`pl-10 px-2 py-1 rounded-lg border border-input bg-background text-foreground h-11 ${errors.destination ? "border-destructive" : ""}`}
                />
                {renderError("destination")}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="depart-date"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Depart")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="depart-date"
                    type="date"
                    value={departDate}
                    onChange={(e) => {
                      setDepartDate(e.target.value);
                      clearError("departDate");
                      clearError("returnDate");
                    }}
                    required
                    {...errorProps("departDate")}
                    className={`pl-10 h-11 rounded-lg ${errors.departDate ? "border-destructive" : ""}`}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                {renderError("departDate")}
              </div>

              {tripType === "round-trip" ? (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="return-date"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                  >
                    {tText("Return")}</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="return-date"
                      type="date"
                      value={returnDate}
                      onChange={(e) => {
                        setReturnDate(e.target.value);
                        clearError("returnDate");
                      }}
                      required
                      {...errorProps("returnDate")}
                      className={`pl-10 h-11 rounded-lg ${errors.returnDate ? "border-destructive" : ""}`}
                      min={departDate || new Date().toISOString().split("T")[0]}
                    />
                  </div>
                  {renderError("returnDate")}
                </div>
              ) : (
                <div />
              )}
            </div>

            {/* Row 2: Travellers / Class / Submit */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div className="space-y-1.5">
                <Label
                  htmlFor="passengers"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Adults")}</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    id="passengers"
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                    className="w-full pl-10 pr-4 h-11 rounded-lg border border-input bg-background text-foreground text-sm"
                    aria-label={tText("Number of adults")}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? tText("Adult") : tText("Adults")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="children"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Children")}</Label>
                <select
                  id="children"
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(e.target.value)}
                  className="w-full px-3 pr-4 h-11 rounded-lg border border-input bg-background text-foreground text-sm"
                  aria-label={tText("Number of children (2-11 years)")}
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? tText("Child") : tText("Children")}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="infants"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Infants")}</Label>
                <select
                  id="infants"
                  value={infantsCount}
                  onChange={(e) => setInfantsCount(e.target.value)}
                  className="w-full px-3 pr-4 h-11 rounded-lg border border-input bg-background text-foreground text-sm"
                  aria-label={tText("Number of infants (under 2 years)")}
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? tText("Infant") : tText("Infants")}
                    </option>
                  ))}
                </select>
              </div>


              <div className="space-y-1.5">
                <Label
                  htmlFor="cabin-class"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Cabin Class")}</Label>
                <select
                  id="cabin-class"
                  value={cabinClass}
                  onChange={(e) => setCabinClass(e.target.value)}
                  className="w-full px-3 pr-4 h-11 rounded-lg border border-input bg-background text-sm"
                  aria-label={tText("Cabin class")}
                >
                  <option value="ECONOMY">{tText("Economy")}</option>
                  <option value="PREMIUM_ECONOMY">{tText("Premium Economy")}</option>
                  <option value="BUSINESS">{tText("Business")}</option>
                  <option value="FIRST">{tText("First Class")}</option>
                </select>
              </div>

              <Button
                type="submit"
                size="lg"
                className="h-12 w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-[15px]"
              >
                <Search className="w-4 h-4 col-span-2 lg:col-span-1" />
                {tText("Search Flights")}</Button>
            </div>
          </form>
        </TabsContent>

        {/* ── HOTELS TAB ── */}
        <TabsContent value="hotels" className="space-y-4">
          <form onSubmit={handleHotelSearch} noValidate aria-label={tText("Hotel search")} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="city-code"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("City")}</Label>
                <PlacesLocationInput
                  id="city-code"
                  value={cityCode}
                  onChange={(v) => {
                    setCityCode(v);
                    clearError("cityCode");
                  }}
                  required
                  aria-describedby={errors.cityCode ? "city-code-error" : undefined}
                  placeholder={tText("City, region, or country")}
                  className={`w-full pl-10 pr-3 bg-background text-foreground rounded-lg border border-input h-11 text-sm ${errors.cityCode ? "border-destructive" : ""}`}
                  aria-invalid={!!errors.cityCode}
                />
                {renderError("cityCode")}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="check-in"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Check-in")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="check-in"
                    type="date"
                    value={checkInDate}
                    onChange={(e) => {
                      setCheckInDate(e.target.value);
                      clearError("checkInDate");
                      clearError("checkOutDate");
                    }}
                    required
                    {...errorProps("checkInDate")}
                    className={`pl-10 h-11 rounded-lg ${errors.checkInDate ? "border-destructive" : ""}`}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                {renderError("checkInDate")}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="check-out"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Check-out")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="check-out"
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => {
                      setCheckOutDate(e.target.value);
                      clearError("checkOutDate");
                    }}
                    required
                    {...errorProps("checkOutDate")}
                    className={`pl-10 h-11 rounded-lg ${errors.checkOutDate ? "border-destructive" : ""}`}
                    min={checkInDate || new Date().toISOString().split("T")[0]}
                  />
                </div>
                {renderError("checkOutDate")}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="hotel-guests"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Guests")}</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    id="hotel-guests"
                    value={hotelGuests}
                    aria-label={tText("Number of guests")}
                    onChange={(e) => setHotelGuests(e.target.value)}
                    className="w-full pl-10 pr-4 h-11 rounded-lg border border-input bg-background text-foreground text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? tText("Guest") : tText("Guests")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="space-y-1.5">
                <Label htmlFor="rooms" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {tText("Rooms")}</Label>
                <select
                  id="rooms"
                  value={rooms}
                  aria-label={tText("Number of rooms")}
                  onChange={(e) => setRooms(e.target.value)}
                  className="w-full px-3 pr-4 h-11 rounded-lg border border-input bg-background text-sm"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? tText("Room") : tText("Rooms")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-[15px]"
                >
                  <Search className="w-4 h-4" />
                  {tText("Search Hotels")}</Button>
              </div>
            </div>
          </form>
        </TabsContent>

        {/* ── CARS TAB ── */}
        <TabsContent value="cars" className="space-y-4">
          <form onSubmit={handleCarSearch} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="pickup-location"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Pick-up Location")}</Label>
                <AirportDropdown
                  value={pickUpLocation}
                  onChange={(value, iataCode) => {
                    setPickUpLocation(value);
                    setPickUpLocationCode(iataCode);
                  }}
                  placeholder={tText("Airport or City")}
                  className={`pl-10 bg-background text-foreground px-2 py-1 rounded-lg border border-input h-11 ${errors.pickUpLocation ? "border-destructive" : ""}`}
                />
                {errors.pickUpLocation && <p className="text-xs text-destructive">{tText(errors.pickUpLocation)}</p>}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="pickup-date"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Pick-up Date")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="pickup-date"
                    type="date"
                    value={pickUpDate}
                    onChange={(e) => setPickUpDate(e.target.value)}
                    className={`pl-10 h-11 rounded-lg ${errors.pickUpDate ? "border-destructive" : ""}`}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                {errors.pickUpDate && <p className="text-xs text-destructive">{tText(errors.pickUpDate)}</p>}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="dropoff-date"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Drop-off Date")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="dropoff-date"
                    type="date"
                    value={dropOffDate}
                    onChange={(e) => setDropOffDate(e.target.value)}
                    className={`pl-10 h-11 rounded-lg ${errors.dropOffDate ? "border-destructive" : ""}`}
                    min={pickUpDate || new Date().toISOString().split("T")[0]}
                  />
                </div>
                {errors.dropOffDate && <p className="text-xs text-destructive">{tText(errors.dropOffDate)}</p>}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="driver-age"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Driver Age")}</Label>
                <Input
                  id="driver-age"
                  type="number"
                  value={driverAge}
                  onChange={(e) => setDriverAge(e.target.value)}
                  min="18"
                  max="99"
                  className="h-11 rounded-lg"
                />
              </div>
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-[15px]"
            >
              <Search className="w-4 h-4" />
              {tText("Search Cars")}</Button>
          </form>
        </TabsContent>

        {/* ── CRUISE TAB ── */}
        <TabsContent value="cruise" className="space-y-4">
          <form onSubmit={handleCruiseSearch} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="cruise-origin"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Departure Port")}</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="cruise-origin"
                    placeholder={tText("Port City")}
                    value={cruiseOrigin}
                    onChange={(e) => setCruiseOrigin(e.target.value)}
                    className="pl-10 h-11 rounded-lg"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="cruise-destination"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Destination")}</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="cruise-destination"
                    placeholder={tText("Destination Region")}
                    value={cruiseDestination}
                    onChange={(e) => setCruiseDestination(e.target.value)}
                    className="pl-10 h-11 rounded-lg"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="cruise-date"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Departure Date")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="cruise-date"
                    type="date"
                    value={cruiseDate}
                    onChange={(e) => setCruiseDate(e.target.value)}
                    className="pl-10 h-11 rounded-lg"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="cruise-passengers"
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {tText("Passengers")}</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    id="cruise-passengers"
                    value={cruisePassengers}
                    onChange={(e) => setCruisePassengers(e.target.value)}
                    className="w-full pl-10 pr-4 h-11 rounded-lg border border-input bg-background text-foreground text-sm"
                    aria-label={tText("Number of passengers")}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? tText("Passenger") : tText("Passengers")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-[15px]"
            >
              <Search className="w-4 h-4" />
              {tText("Search Cruises")}</Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SearchWidget;
