import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { AddItemModal } from "../components/AddItemModal";
import { EditItemModal } from "../components/EditItemModal";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  isAvailable: boolean;
}

export function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    const mockMenu: MenuItem[] = [
      { id: "1", name: "Masala Dosa", price: 60, category: "Main Course", isAvailable: true },
      { id: "2", name: "Idli Sambar", price: 40, category: "Main Course", isAvailable: true },
      { id: "3", name: "Filter Coffee", price: 25, category: "Beverages", isAvailable: true },
    ];
    setMenuItems(mockMenu);
    setLoading(false);
  };

  const handleAdd = async (item: Omit<MenuItem, "id">) => {
    const newItem = { ...item, id: Date.now().toString() };
    setMenuItems((prev) => [...prev, newItem]);
    setShowAddModal(false);
    await fetchMenu();
  };

  const handleEdit = async (item: MenuItem) => {
    setMenuItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    setEditingItem(null);
    await fetchMenu();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      setMenuItems((prev) => prev.filter((item) => item.id !== id));
      await fetchMenu();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl">Menu Management</h1>
          <p className="text-sm text-muted-foreground">Add, edit, or remove menu items</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-accent transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Item</span>
        </button>
      </div>

      <div className="space-y-3">
        {menuItems.map((item) => (
          <div key={item.id} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="text-base">{item.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      item.isAvailable
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{item.category}</span>
                  <span className="text-primary">₹{item.price}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingItem(item)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && <AddItemModal onAdd={handleAdd} onClose={() => setShowAddModal(false)} />}
      {editingItem && (
        <EditItemModal item={editingItem} onEdit={handleEdit} onClose={() => setEditingItem(null)} />
      )}
    </div>
  );
}
