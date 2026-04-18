import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createVehicle } from "../services/vehicleService";
import { useAuth } from "../contexts/AuthContext";
import VehicleForm from "../components/VehicleForm";
import toast from "react-hot-toast";

export default function AddVehiclePage() {
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(form, imageFile) {
    setSubmitting(true);
    try {
      const id = await createVehicle(form, imageFile, user.uid);
      toast.success("Vehicle record created!");
      navigate(`/vehicles/${id}`);
    } catch (err) {
      toast.error("Failed to save record: " + (err.message || ""));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Add Vehicle Record
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Submit a new vehicle for workshop review
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        <VehicleForm
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Submit Record"
        />
      </div>
    </div>
  );
}
