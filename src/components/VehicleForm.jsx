import { useState, useEffect, useRef } from "react";
import { Loader2, Plus } from "lucide-react";
import ImageUpload from "./ImageUpload";
import clsx from "clsx";
import toast from "react-hot-toast";

const INITIAL_VEHICLE_GROUPS = [
  "Staff Car",
  "Bus",
  "Truck",
  "Coaster Bus",
  "Motorcycle",
  "Jeep",
  "Ambulance",
  "APC",
  "Other",
];
const INITIAL_VEHICLE_MODELS = [
  "Toyota Land Cruiser",
  "Toyota Hilux",
  "Hummer H1",
  "Nissan Patrol",
  "Mercedes Benz 911",
  "Isuzu Truck",
  "Hyundai Bus",
  "Ashok Leyland Bus",
  "Volvo Bus",
  "Other",
];
const INITIAL_UNITS = [
  "HQ 10 Inf Div",
  "HQ 5 Mech Div",
  "A Company",
  "B Company",
  "C Company",
  "Support Unit",
  "Other",
];
const INITIAL_MAJOR_FAULTS = [
  "Engine Failure",
  "Transmission Problem",
  "Brake System Failure",
  "Electrical Issues",
  "Suspension Damage",
  "Body Damage",
  "Overheating",
  "Fuel System Problem",
  "Other",
];
const INITIAL_PARTS_DEMAND_STATUS = [
  "NO_DEMAND",
  "DEMAND_PENDING",
  "RECEIVED",
  "CANCELLED",
];
const STATUSES = [
  { value: "IN_WORKSHOP", label: "In Workshop" },
  { value: "COMPLETED", label: "Completed" },
];

function Field({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition";

export default function VehicleForm({
  initialData = {},
  onSubmit,
  submitting,
  submitLabel = "Save Record",
}) {
  const [form, setForm] = useState({
    baNumber: "",
    model: "",
    vehicleGroup: "",
    unit: "",
    inDate: "",
    majorFault: "",
    demandNo: "",
    daysInWorkshop: "",
    remarks: "",
    status: "IN_WORKSHOP",
    partsDemandStatus: "NO_DEMAND",
    ...initialData,
  });
  const [imageFile, setImageFile] = useState(null);
  const [vehicleGroups, setVehicleGroups] = useState(INITIAL_VEHICLE_GROUPS);
  const [groupInput, setGroupInput] = useState("");
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupInput, setNewGroupInput] = useState("");
  const [vehicleModels, setVehicleModels] = useState(INITIAL_VEHICLE_MODELS);
  const [modelInput, setModelInput] = useState("");
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [addingModel, setAddingModel] = useState(false);
  const [newModelInput, setNewModelInput] = useState("");
  const [units, setUnits] = useState(INITIAL_UNITS);
  const [unitInput, setUnitInput] = useState("");
  const [showUnitDropdown, setShowUnitDropdown] = useState(false);
  const [addingUnit, setAddingUnit] = useState(false);
  const [newUnitInput, setNewUnitInput] = useState("");
  const [majorFaults, setMajorFaults] = useState(INITIAL_MAJOR_FAULTS);
  const [faultInput, setFaultInput] = useState("");
  const [showFaultDropdown, setShowFaultDropdown] = useState(false);
  const [addingFault, setAddingFault] = useState(false);
  const [newFaultInput, setNewFaultInput] = useState("");
  const [partsDemandStatuses, setPartsDemandStatuses] = useState(
    INITIAL_PARTS_DEMAND_STATUS,
  );
  const [partsDemandInput, setPartsDemandInput] = useState("");
  const [showPartsDemandDropdown, setShowPartsDemandDropdown] = useState(false);
  const [addingPartsDemand, setAddingPartsDemand] = useState(false);
  const [newPartsDemandInput, setNewPartsDemandInput] = useState("");
  const [statuses, setStatuses] = useState([
    "IN_WORKSHOP",
    "COMPLETED",
  ]);
  const [statusInput, setStatusInput] = useState("");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [addingStatus, setAddingStatus] = useState(false);
  const [newStatusInput, setNewStatusInput] = useState("");
  const dropdownRefs = useRef({});

  function onChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  useEffect(() => {
    function handleClickOutside(event) {
      const isClickInsideAnyDropdown = Object.values(dropdownRefs.current).some(
        (ref) => ref && ref.contains(event.target),
      );
      if (!isClickInsideAnyDropdown) {
        setShowModelDropdown(false);
        setShowGroupDropdown(false);
        setShowUnitDropdown(false);
        setShowFaultDropdown(false);
        setShowStatusDropdown(false);
        setShowPartsDemandDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleAddVehicleGroup() {
    const trimmed = newGroupInput.trim();
    if (!trimmed) {
      toast.error("Please enter a vehicle group name");
      return;
    }
    if (vehicleGroups.includes(trimmed)) {
      toast.error("This vehicle group already exists");
      return;
    }
    setVehicleGroups((prev) => [...prev, trimmed]);
    setForm((f) => ({ ...f, vehicleGroup: trimmed }));
    setGroupInput("");
    setNewGroupInput("");
    setAddingGroup(false);
    toast.success(`"${trimmed}" added to vehicle groups`);
  }

  function handleSelectVehicleGroup(group) {
    setForm((f) => ({ ...f, vehicleGroup: group }));
    setGroupInput("");
    setShowGroupDropdown(false);
  }

  function handleAddVehicleModel() {
    const trimmed = newModelInput.trim();
    if (!trimmed) {
      toast.error("Please enter a vehicle model name");
      return;
    }
    if (vehicleModels.includes(trimmed)) {
      toast.error("This vehicle model already exists");
      return;
    }
    setVehicleModels((prev) => [...prev, trimmed]);
    setForm((f) => ({ ...f, model: trimmed }));
    setModelInput("");
    setNewModelInput("");
    setAddingModel(false);
    toast.success(`"${trimmed}" added to vehicle models`);
  }

  function handleSelectVehicleModel(model) {
    setForm((f) => ({ ...f, model }));
    setModelInput("");
    setShowModelDropdown(false);
  }

  function handleAddUnit() {
    const trimmed = newUnitInput.trim();
    if (!trimmed) {
      toast.error("Please enter a unit name");
      return;
    }
    if (units.includes(trimmed)) {
      toast.error("This unit already exists");
      return;
    }
    setUnits((prev) => [...prev, trimmed]);
    setForm((f) => ({ ...f, unit: trimmed }));
    setUnitInput("");
    setNewUnitInput("");
    setAddingUnit(false);
    toast.success(`"${trimmed}" added to units`);
  }

  function handleSelectUnit(unit) {
    setForm((f) => ({ ...f, unit }));
    setUnitInput("");
    setShowUnitDropdown(false);
  }

  function handleAddMajorFault() {
    const trimmed = newFaultInput.trim();
    if (!trimmed) {
      toast.error("Please enter a fault description");
      return;
    }
    if (majorFaults.includes(trimmed)) {
      toast.error("This fault already exists");
      return;
    }
    setMajorFaults((prev) => [...prev, trimmed]);
    setForm((f) => ({ ...f, majorFault: trimmed }));
    setFaultInput("");
    setNewFaultInput("");
    setAddingFault(false);
    toast.success(`"${trimmed}" added to major faults`);
  }

  function handleSelectMajorFault(fault) {
    setForm((f) => ({ ...f, majorFault: fault }));
    setFaultInput("");
    setShowFaultDropdown(false);
  }

  function handleAddPartsDemandStatus() {
    const trimmed = newPartsDemandInput.trim();
    if (!trimmed) {
      toast.error("Please enter a parts demand status");
      return;
    }
    if (partsDemandStatuses.includes(trimmed)) {
      toast.error("This status already exists");
      return;
    }
    setPartsDemandStatuses((prev) => [...prev, trimmed]);
    setForm((f) => ({ ...f, partsDemandStatus: trimmed }));
    setPartsDemandInput("");
    setNewPartsDemandInput("");
    setAddingPartsDemand(false);
    toast.success(`"${trimmed}" added to parts demand status`);
  }

  function handleSelectPartsDemandStatus(status) {
    setForm((f) => ({ ...f, partsDemandStatus: status }));
    setPartsDemandInput("");
    setShowPartsDemandDropdown(false);
  }

  function handleAddStatus() {
    const trimmed = newStatusInput.trim();
    if (!trimmed) {
      toast.error("Please enter a status");
      return;
    }
    if (statuses.includes(trimmed)) {
      toast.error("This status already exists");
      return;
    }
    setStatuses((prev) => [...prev, trimmed]);
    setForm((f) => ({ ...f, status: trimmed }));
    setStatusInput("");
    setNewStatusInput("");
    setAddingStatus(false);
    toast.success(`"${trimmed}" added to statuses`);
  }

  function handleSelectStatus(status) {
    setForm((f) => ({ ...f, status }));
    setStatusInput("");
    setShowStatusDropdown(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.vehicleGroup.trim()) {
      toast.error("Please select or add a vehicle group");
      return;
    }
    if (!form.model.trim()) {
      toast.error("Please select or add a vehicle model");
      return;
    }
    if (!form.unit.trim()) {
      toast.error("Please select or add a unit");
      return;
    }
    if (!form.majorFault.trim()) {
      toast.error("Please select or add a major fault");
      return;
    }
    onSubmit(form, imageFile);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="BA Number" required>
          <input
            name="baNumber"
            value={form.baNumber}
            onChange={onChange}
            required
            placeholder="e.g. 010130"
            className={inputClass}
          />
        </Field>

        <Field label="Vehicle Model" required>
          <div className="relative" ref={(el) => (dropdownRefs.current.model = el)}>
            <input
              type="text"
              value={modelInput || form.model}
              onChange={(e) => {
                setModelInput(e.target.value);
                setShowModelDropdown(true);
              }}
              onFocus={() => setShowModelDropdown(true)}
              placeholder="Select or add a vehicle model..."
              className={inputClass}
            />
            {showModelDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-56 overflow-y-auto">
                {!addingModel ? (
                  <>
                    {vehicleModels
                      .filter((m) =>
                        m
                          .toLowerCase()
                          .includes((modelInput || form.model).toLowerCase()),
                      )
                      .map((model) => (
                        <button
                          key={model}
                          type="button"
                          onClick={() => handleSelectVehicleModel(model)}
                          className="w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          {model}
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setAddingModel(true)}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
                    >
                      <Plus size={14} />
                      Add new model
                    </button>
                  </>
                ) : (
                  <div className="p-3 space-y-2 border-t border-slate-200 dark:border-slate-700">
                    <input
                      type="text"
                      value={newModelInput}
                      onChange={(e) => setNewModelInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleAddVehicleModel()
                      }
                      placeholder="Enter model name..."
                      className="w-full px-2 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddVehicleModel}
                        disabled={!newModelInput.trim()}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded transition-colors"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingModel(false);
                          setNewModelInput("");
                        }}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-900 dark:text-slate-100 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Field>

        <Field label="Vehicle Group" required>
          <div className="relative" ref={(el) => (dropdownRefs.current.group = el)}>
            <input
              type="text"
              value={groupInput || form.vehicleGroup}
              onChange={(e) => {
                setGroupInput(e.target.value);
                setShowGroupDropdown(true);
              }}
              onFocus={() => setShowGroupDropdown(true)}
              placeholder="Select or add a vehicle group..."
              className={inputClass}
            />
            {showGroupDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-56 overflow-y-auto">
                {!addingGroup ? (
                  <>
                    {vehicleGroups
                      .filter((g) =>
                        g
                          .toLowerCase()
                          .includes(
                            (groupInput || form.vehicleGroup).toLowerCase(),
                          ),
                      )
                      .map((group) => (
                        <button
                          key={group}
                          type="button"
                          onClick={() => handleSelectVehicleGroup(group)}
                          className="w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          {group}
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setAddingGroup(true)}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
                    >
                      <Plus size={14} />
                      Add new group
                    </button>
                  </>
                ) : (
                  <div className="p-3 space-y-2 border-t border-slate-200 dark:border-slate-700">
                    <input
                      type="text"
                      value={newGroupInput}
                      onChange={(e) => setNewGroupInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleAddVehicleGroup()
                      }
                      placeholder="Enter group name..."
                      className="w-full px-2 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddVehicleGroup}
                        disabled={!newGroupInput.trim()}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded transition-colors"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingGroup(false);
                          setNewGroupInput("");
                        }}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-900 dark:text-slate-100 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Field>

        <Field label="Unit" required>
          <div className="relative" ref={(el) => (dropdownRefs.current.unit = el)}>
            <input
              type="text"
              value={unitInput || form.unit}
              onChange={(e) => {
                setUnitInput(e.target.value);
                setShowUnitDropdown(true);
              }}
              onFocus={() => setShowUnitDropdown(true)}
              placeholder="Select or add a unit..."
              className={inputClass}
            />
            {showUnitDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-56 overflow-y-auto">
                {!addingUnit ? (
                  <>
                    {units
                      .filter((u) =>
                        u
                          .toLowerCase()
                          .includes((unitInput || form.unit).toLowerCase()),
                      )
                      .map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => handleSelectUnit(unit)}
                          className="w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          {unit}
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setAddingUnit(true)}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
                    >
                      <Plus size={14} />
                      Add new unit
                    </button>
                  </>
                ) : (
                  <div className="p-3 space-y-2 border-t border-slate-200 dark:border-slate-700">
                    <input
                      type="text"
                      value={newUnitInput}
                      onChange={(e) => setNewUnitInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleAddUnit()
                      }
                      placeholder="Enter unit name..."
                      className="w-full px-2 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddUnit}
                        disabled={!newUnitInput.trim()}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded transition-colors"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingUnit(false);
                          setNewUnitInput("");
                        }}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-900 dark:text-slate-100 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Field>

        <Field label="Date In" required>
          <input
            type="date"
            name="inDate"
            value={form.inDate}
            onChange={onChange}
            required
            className={inputClass}
          />
        </Field>

        <Field label="Demand No.">
          <input
            name="demandNo"
            value={form.demandNo}
            onChange={onChange}
            placeholder="e.g. 149/25/926"
            className={inputClass}
          />
        </Field>

        <Field label="Days in Workshop">
          <input
            type="number"
            name="daysInWorkshop"
            value={form.daysInWorkshop}
            onChange={onChange}
            min={0}
            placeholder="0"
            className={inputClass}
          />
        </Field>

        <Field label="Status">
          <div className="relative" ref={(el) => (dropdownRefs.current.status = el)}>
            <input
              type="text"
              value={statusInput || form.status}
              onChange={(e) => {
                setStatusInput(e.target.value);
                setShowStatusDropdown(true);
              }}
              onFocus={() => setShowStatusDropdown(true)}
              placeholder="Select or add a status..."
              className={inputClass}
            />
            {showStatusDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-56 overflow-y-auto">
                {!addingStatus ? (
                  <>
                    {statuses
                      .filter((s) =>
                        s
                          .toLowerCase()
                          .includes(
                            (statusInput || form.status).toLowerCase(),
                          ),
                      )
                      .map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => handleSelectStatus(status)}
                          className="w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          {status}
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setAddingStatus(true)}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
                    >
                      <Plus size={14} />
                      Add new status
                    </button>
                  </>
                ) : (
                  <div className="p-3 space-y-2 border-t border-slate-200 dark:border-slate-700">
                    <input
                      type="text"
                      value={newStatusInput}
                      onChange={(e) => setNewStatusInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleAddStatus()
                      }
                      placeholder="Enter status..."
                      className="w-full px-2 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddStatus}
                        disabled={!newStatusInput.trim()}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded transition-colors"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingStatus(false);
                          setNewStatusInput("");
                        }}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-900 dark:text-slate-100 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Field>

        <Field label="Parts Demand Status">
          <div
            className="relative"
            ref={(el) => (dropdownRefs.current.partsDemand = el)}
          >
            <input
              type="text"
              value={partsDemandInput || form.partsDemandStatus}
              onChange={(e) => {
                setPartsDemandInput(e.target.value);
                setShowPartsDemandDropdown(true);
              }}
              onFocus={() => setShowPartsDemandDropdown(true)}
              placeholder="Select or add a parts demand status..."
              className={inputClass}
            />
            {showPartsDemandDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-56 overflow-y-auto">
                {!addingPartsDemand ? (
                  <>
                    {partsDemandStatuses
                      .filter((s) =>
                        s
                          .toLowerCase()
                          .includes(
                            (
                              partsDemandInput || form.partsDemandStatus
                            ).toLowerCase(),
                          ),
                      )
                      .map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            handleSelectPartsDemandStatus(status)
                          }
                          className="w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          {status}
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setAddingPartsDemand(true)}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
                    >
                      <Plus size={14} />
                      Add new status
                    </button>
                  </>
                ) : (
                  <div className="p-3 space-y-2 border-t border-slate-200 dark:border-slate-700">
                    <input
                      type="text"
                      value={newPartsDemandInput}
                      onChange={(e) =>
                        setNewPartsDemandInput(e.target.value)
                      }
                      onKeyPress={(e) =>
                        e.key === "Enter" &&
                        handleAddPartsDemandStatus()
                      }
                      placeholder="Enter parts demand status..."
                      className="w-full px-2 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddPartsDemandStatus}
                        disabled={!newPartsDemandInput.trim()}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded transition-colors"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingPartsDemand(false);
                          setNewPartsDemandInput("");
                        }}
                        className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-900 dark:text-slate-100 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Field>
      </div>

      <Field label="Major Fault" required>
        <div className="relative" ref={(el) => (dropdownRefs.current.fault = el)}>
          <input
            type="text"
            value={faultInput || form.majorFault}
            onChange={(e) => {
              setFaultInput(e.target.value);
              setShowFaultDropdown(true);
            }}
            onFocus={() => setShowFaultDropdown(true)}
            placeholder="Select or add a major fault..."
            className={inputClass}
          />
          {showFaultDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-56 overflow-y-auto">
              {!addingFault ? (
                <>
                  {majorFaults
                    .filter((f) =>
                      f
                        .toLowerCase()
                        .includes(
                          (faultInput || form.majorFault).toLowerCase(),
                        ),
                    )
                    .map((fault) => (
                      <button
                        key={fault}
                        type="button"
                        onClick={() => handleSelectMajorFault(fault)}
                        className="w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        {fault}
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => setAddingFault(true)}
                    className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-2"
                  >
                    <Plus size={14} />
                    Add new fault
                  </button>
                </>
              ) : (
                <div className="p-3 space-y-2 border-t border-slate-200 dark:border-slate-700">
                  <input
                    type="text"
                    value={newFaultInput}
                    onChange={(e) => setNewFaultInput(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && handleAddMajorFault()
                    }
                    placeholder="Enter fault description..."
                    className="w-full px-2 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleAddMajorFault}
                      disabled={!newFaultInput.trim()}
                      className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded transition-colors"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingFault(false);
                        setNewFaultInput("");
                      }}
                      className="flex-1 px-2 py-1.5 text-xs font-medium bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-900 dark:text-slate-100 rounded transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
            )}
          </div>
      </Field>

      <Field label="Remarks">
        <textarea
          name="remarks"
          value={form.remarks}
          onChange={onChange}
          rows={3}
          placeholder="Additional notes or work status..."
          className={clsx(inputClass, "resize-none")}
        />
      </Field>

      <Field label="Vehicle Image">
        <div className="relative opacity-50 pointer-events-none">
          <ImageUpload
            onChange={setImageFile}
            existingUrl={initialData.imageUrl}
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic">
          ℹ️ This feature will be added later. You can add vehicle images in a
          future update.
        </p>
      </Field>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {submitting && <Loader2 size={14} className="animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
