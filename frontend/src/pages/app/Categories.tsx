import { FormDialog as Modal } from "@/components/FormDialog";
import { ModalActions } from "@/components/ModalActions";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import { useCategories, store } from "@/hooks/useFinanceData";
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from "@/components/CategoryIcon";

const PRESET_COLORS = [
  { name: "Orange", value: "#ff7b00" },
  { name: "Pink", value: "#ff33a1" },
  { name: "Purple", value: "#9b5de5" },
  { name: "Lime", value: "#d1ff26" },
  { name: "Green", value: "#00c878" },
  { name: "Sky blue", value: "#38bdf8" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Red", value: "#ef4444" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Cyan", value: "#06b6d4" },
];

const catSchema = z.object({
  name: z.string().min(1, "Required"),
  icon: z.string().min(1, "Pick an icon"),
  color: z.string().min(1, "Pick a color"),
});
type CatForm = z.infer<typeof catSchema>;

export default function CategoriesPage() {
  const categories = useCategories();
  const [showModal, setShowModal] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CatForm>({
    resolver: zodResolver(catSchema),
    defaultValues: { icon: "home", color: "#ff7b00" },
  });
  const selectedIcon = watch("icon");
  const selectedColor = watch("color");

  const onSubmit = (data: CatForm) => {
    store.addCategory(data);
    toast.success("Category created!");
    reset({ icon: "home", color: "#ff7b00" });
    setShowModal(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete the category “${name}”? This cannot be undone.`)) return;
    store.deleteCategory(id);
    toast.success(`Deleted category “${name}”.`);
  };

  return (
    <AppLayout title="Categories">
      <div className="p-5 lg:p-8 max-w-4xl mx-auto pb-16">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-white/40">
            {categories.length} categor{categories.length !== 1 ? "ies" : "y"}
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-flux-orange text-black font-semibold text-sm px-4 py-2 rounded-xl hover:bg-flux-orange/90 transition-colors"
          >
            <Plus size={16} /> New Category
          </button>
        </div>

        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="text-4xl">🏷️</div>
            <p className="text-white/30 text-sm">No categories yet</p>
            <button
              onClick={() => setShowModal(true)}
              className="text-sm text-flux-orange hover:underline flex items-center gap-1"
            >
              <Plus size={14} /> Create one
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {categories.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="group relative rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 hover:border-white/[0.15] transition-all"
                style={{ borderColor: `${c.color}22` }}
              >
                <div
                  className="size-11 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${c.color}22` }}
                >
                  <CategoryIcon icon={c.icon} name={c.name} size={21} className="text-white/80" />
                </div>
                <p className="font-medium text-sm truncate">{c.name}</p>
                <button
                  type="button"
                  aria-label={`Delete category ${c.name}`}
                  onClick={() => handleDelete(c.id, c.name)}
                  className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-flux-pink/15 hover:text-flux-pink focus-visible:outline-2 focus-visible:outline-flux-orange"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <Modal
            onClose={() => {
              setShowModal(false);
              reset({ icon: "home", color: "#ff7b00" });
            }}
            title="New Category"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Name</label>
                <input
                  {...register("name")}
                  placeholder="e.g. Food & Dining"
                  className="form-input w-full"
                />
                {errors.name && (
                  <p className="text-xs text-flux-pink mt-1">{errors.name.message}</p>
                )}
              </div>
              <fieldset className="min-w-0">
                <legend className="mb-2 text-xs text-white/70">Icon</legend>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_ICON_OPTIONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setValue("icon", icon)}
                      aria-label={`Use ${icon} icon`}
                      aria-pressed={selectedIcon === icon}
                      className={`size-9 rounded-xl flex items-center justify-center transition-all ${selectedIcon === icon ? "bg-flux-orange/20 text-flux-orange ring-2 ring-flux-orange/40" : "bg-white/[0.05] text-white/60 hover:bg-white/[0.1] hover:text-white"}`}
                    >
                      <CategoryIcon icon={icon} size={17} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="min-w-0">
                <legend className="mb-2 text-xs text-white/70">Color</legend>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map(({ name, value: color }) => (
                    <button
                      key={color}
                      aria-label={name}
                      aria-pressed={selectedColor === color}
                      type="button"
                      onClick={() => setValue("color", color)}
                      className={`size-8 rounded-full transition-all ${selectedColor === color ? "ring-2 ring-white/60 ring-offset-2 ring-offset-[#111] scale-110" : "hover:scale-105"}`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </fieldset>
              {/* Preview */}
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3 flex items-center gap-3">
                <div
                  className="size-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${selectedColor}22` }}
                >
                  <CategoryIcon icon={selectedIcon} size={18} />
                </div>
                <span className="text-sm font-medium text-white/70">
                  {watch("name") || "Category Name"}
                </span>
                <div
                  className="ml-auto size-2.5 rounded-full"
                  style={{ background: selectedColor }}
                />
              </div>
              <ModalActions
                onCancel={() => {
                  setShowModal(false);
                  reset({ icon: "home", color: "#ff7b00" });
                }}
                label="Create"
              />
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
