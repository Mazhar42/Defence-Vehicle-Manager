import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { getVehicle, updateVehicle } from "../services/vehicleService";
import VehicleForm from "../components/VehicleForm";
import toast from "react-hot-toast";

export default function EditVehiclePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getVehicle(id)
      .then((v) => {
        setVehicle(v);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Vehicle not found");
        navigate("/vehicles");
      });
  }, [id]);

  async function handleSubmit(form, imageFile) {
    setSubmitting(true);
    try {
      await updateVehicle(id, form, imageFile);
      toast.success("Record updated!");
      navigate(`/vehicles/${id}`);
    } catch (err) {
      toast.error("Failed to update: " + (err.message || ""));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading)
    return (
      <div className="flex justify-center py-16">
        <div className="w-7 h-7 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );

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
            Edit Vehicle — {vehicle?.baNumber}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {vehicle?.model}
          </p>
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        <VehicleForm
          initialData={vehicle}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Update Record"
        />
      </div>
    </div>
  );
}
