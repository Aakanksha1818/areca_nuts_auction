import { useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createAuction } from "../api/auction.js";
import { getVarieties } from "../api/variety.js";
import { useNavigate } from "react-router";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { useLanguage } from "../context/LanguageContext";
import { RiPlantLine } from "react-icons/ri";

export const CreateAuction = () => {
  const fileInputRef = useRef();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { t } = useLanguage();

  const { data: varieties, isLoading: varietiesLoading } = useQuery({
    queryKey: ["varieties"],
    queryFn: getVarieties,
    staleTime: 60 * 1000,
  });

  const [formData, setFormData] = useState({
    itemName: "",
    itemDescription: "",
    itemCategory: "",
    startingPrice: "",
    itemStartDate: "",
    itemEndDate: "",
    itemPhoto: "",
    variety: "",
    quantity: "",
    grade: "",
    origin: "",
    moistureContent: "",
    harvestDate: "",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createAuction,
    onSuccess: (data) => {
      setFormData({
        itemName: "", itemDescription: "", itemCategory: "", startingPrice: "",
        itemStartDate: "", itemEndDate: "", itemPhoto: "",
        variety: "", quantity: "", grade: "", origin: "", moistureContent: "", harvestDate: "",
      });
      setError("");
      queryClient.invalidateQueries({ queryKey: ["viewAuctions"] });
      queryClient.invalidateQueries({ queryKey: ["allAuction"] });
      queryClient.invalidateQueries({ queryKey: ["myauctions"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["varieties"] });
      navigate(`/auction/${data.newAuction._id}`);
    },
    onError: (error) => setError(error?.response?.data?.message || "Something went wrong"),
  });

  const grades = ["Premium", "Grade A", "Grade B", "Grade C"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Auto-fill category and name when variety is selected
    if (name === "variety" && varieties) {
      const selected = varieties.find((v) => v._id === value);
      if (selected) {
        setFormData((prev) => ({
          ...prev,
          variety: value,
          itemCategory: selected.name,
          itemName: prev.itemName || `${selected.name} Lot`,
          origin: prev.origin || selected.origin,
        }));
      }
    }
    setError("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        return;
      }
      if (file.size / (1024 * 1024) > 5) {
        setError("File size must be less than 5 MB.");
        return;
      }
      setFormData((prev) => ({ ...prev, itemPhoto: file }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.itemPhoto) { setError("Please upload an image."); return; }
    if (!formData.variety) { setError("Please select a variety."); return; }

    const start = new Date(formData.itemStartDate);
    const end = new Date(formData.itemEndDate);
    if (end <= start) { setError("End date must be after start date."); return; }

    // Build FormData including new fields
    const fd = new FormData();
    fd.append("itemName", formData.itemName);
    fd.append("startingPrice", formData.startingPrice);
    fd.append("itemDescription", formData.itemDescription);
    fd.append("itemCategory", formData.itemCategory);
    fd.append("itemStartDate", formData.itemStartDate);
    fd.append("itemEndDate", formData.itemEndDate);
    fd.append("itemPhoto", formData.itemPhoto);
    fd.append("variety", formData.variety);
    if (formData.quantity) fd.append("quantity", formData.quantity);
    if (formData.grade) fd.append("grade", formData.grade);
    if (formData.origin) fd.append("origin", formData.origin);
    if (formData.moistureContent) fd.append("moistureContent", formData.moistureContent);
    if (formData.harvestDate) fd.append("harvestDate", formData.harvestDate);

    mutate(fd);
  };

  const today = new Date().toISOString().split("T")[0];
  const maxStart = new Date();
  maxStart.setDate(maxStart.getDate() + 15);
  const maxStartDate = maxStart.toISOString().split("T")[0];
  let maxEndDate = "";
  if (formData.itemStartDate) {
    const end = new Date(formData.itemStartDate);
    end.setDate(end.getDate() + 15);
    maxEndDate = end.toISOString().split("T")[0];
  }

  if (varietiesLoading) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
            <RiPlantLine className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('createNewLot')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Fill in the details to create your auction lot</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg">
          <div className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Variety Selection */}
              <div>
                <label htmlFor="variety" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  {t('variety')} <span className="text-red-500">*</span>
                </label>
                <select
                  id="variety" name="variety" value={formData.variety} onChange={handleInputChange}
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                >
                  <option value="">{t('selectVariety')}</option>
                  {varieties?.map((v) => (
                    <option key={v._id} value={v._id}>{v.name} - {v.origin}</option>
                  ))}
                </select>
              </div>

              {/* Lot Name */}
              <div>
                <label htmlFor="itemName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  {t('lotName')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text" id="itemName" name="itemName" value={formData.itemName} onChange={handleInputChange}
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g., Premium White Supari - 50kg lot"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="itemDescription" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="itemDescription" name="itemDescription" value={formData.itemDescription} onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-vertical"
                  placeholder="Describe the quality, processing, and any special details"
                  required
                />
              </div>

              {/* Quantity + Grade + Origin */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1.5">Quantity (kg)</label>
                  <input
                    type="number" id="quantity" name="quantity" value={formData.quantity} onChange={handleInputChange}
                    min="1" step="0.5"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="e.g., 50"
                  />
                </div>
                <div>
                  <label htmlFor="grade" className="block text-sm font-medium text-gray-700 mb-1.5">Grade</label>
                  <select
                    id="grade" name="grade" value={formData.grade} onChange={handleInputChange}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="">Select grade</option>
                    {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="origin" className="block text-sm font-medium text-gray-700 mb-1.5">Origin</label>
                  <input
                    type="text" id="origin" name="origin" value={formData.origin} onChange={handleInputChange}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="e.g., Karnataka"
                  />
                </div>
              </div>

              {/* Moisture + Harvest Date + Starting Price */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="moistureContent" className="block text-sm font-medium text-gray-700 mb-1.5">Moisture (%)</label>
                  <input
                    type="number" id="moistureContent" name="moistureContent" value={formData.moistureContent} onChange={handleInputChange}
                    min="0" max="100" step="0.1"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="e.g., 12"
                  />
                </div>
                <div>
                  <label htmlFor="harvestDate" className="block text-sm font-medium text-gray-700 mb-1.5">Harvest Date</label>
                  <input
                    type="date" id="harvestDate" name="harvestDate" value={formData.harvestDate} onChange={handleInputChange}
                    max={today}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="startingPrice" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Starting Price (Rs/kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number" id="startingPrice" name="startingPrice" value={formData.startingPrice} onChange={handleInputChange}
                    min="1" step="1"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="e.g., 400"
                    required
                  />
                </div>
              </div>

              {/* Auction Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="itemStartDate" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date" id="itemStartDate" name="itemStartDate" min={today} max={maxStartDate}
                    value={formData.itemStartDate} onChange={handleInputChange}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="itemEndDate" className="block text-sm font-medium text-gray-700 mb-1.5">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date" id="itemEndDate" name="itemEndDate" min={formData.itemStartDate} max={maxEndDate}
                    value={formData.itemEndDate} onChange={handleInputChange}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              {/* Photo */}
              <div>
                <label htmlFor="itemPhoto" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Photo <span className="text-red-500">*</span>
                </label>
                <input
                  type="file" id="itemPhoto" name="itemPhoto" onChange={handleFileChange} ref={fileInputRef} accept="image/*"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
                {formData.itemPhoto && (
                  <div className="mt-3 flex items-center gap-3">
                    <img src={URL.createObjectURL(formData.itemPhoto)} alt="Preview" className="w-20 h-20 object-cover rounded-lg border" />
                    <button
                      type="button"
                      onClick={() => { setFormData((prev) => ({ ...prev, itemPhoto: "" })); fileInputRef.current.value = ""; }}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
              )}

              <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="submit" disabled={isPending}
                  className="w-full bg-emerald-600 text-white py-3 px-6 rounded-xl hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 font-semibold transition-colors shadow-lg hover:shadow-xl"
                >
                  {isPending ? t('creatingLot') : t('createLotBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-6 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-300 mb-2">💡 {t('tips')}</h3>
          <ul className="space-y-1.5 text-emerald-800 dark:text-emerald-200 text-xs">
            <li>✓ Upload clear photos showing the areca nut quality and color</li>
            <li>✓ Specify accurate moisture content and grade for buyer confidence</li>
            <li>✓ Set a competitive starting price based on current market rates</li>
            <li>✓ 3-7 day auction duration typically works best</li>
            <li>✓ Include harvest date to show freshness</li>
          </ul>
        </div>
      </main>
    </div>
  );
};
