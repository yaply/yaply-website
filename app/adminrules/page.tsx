"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Flag, ChevronUp, ChevronDown, GripVertical } from "lucide-react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Rule = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

function SortableItem({ rule, index, totalItems, onEdit, onDelete, onMove }: { rule: Rule; index: number; totalItems: number; onEdit: () => void; onDelete: () => void; onMove: (direction: "up" | "down") => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: rule.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border bg-background shadow-sm ${isDragging ? "opacity-50" : ""}`}
    >
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
          <div className="flex items-center gap-3 flex-1">
            <div {...attributes} {...listeners} className="cursor-grab">
              <GripVertical className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-base mb-1">{rule.title}</h4>
              <p className="text-sm text-muted-foreground mb-2">{rule.content}</p>
              <div className="text-xs text-muted-foreground">
                Created: {new Date(rule.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <div className="flex flex-col gap-1 sm:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onMove("up")}
                disabled={index === 0}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onMove("down")}
                disabled={index === totalItems - 1}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ManageRulesPage() {
  const [rules, setRules] = useState<Rule[]>([
    {
      id: "rule-1",
      title: "No Toxicity",
      content: "Be respectful and avoid toxic behavior, including insults, harassment, or hate speech.",
      createdAt: new Date().toISOString(),
    },
    {
      id: "rule-2",
      title: "Respect Others",
      content: "Treat all users with kindness and respect their opinions, even if you disagree.",
      createdAt: new Date().toISOString(),
    },
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const openCreateDialog = () => {
    setFormData({ title: "", content: "" });
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (rule: Rule) => {
    setFormData({
      title: rule.title,
      content: rule.content,
    });
    setEditingRule(rule);
    setIsCreateDialogOpen(true);
  };

  const closeDialog = () => {
    setIsCreateDialogOpen(false);
    setEditingRule(null);
  };

  const saveRule = () => {
    const newRule: Rule = {
      id: editingRule?.id || `rule-${Date.now()}`,
      title: formData.title,
      content: formData.content,
      createdAt: editingRule?.createdAt || new Date().toISOString(),
    };

    if (editingRule) {
      setRules(rules.map(r => r.id === editingRule.id ? newRule : r));
    } else {
      setRules([...rules, newRule]);
    }
    closeDialog();
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setRules((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const moveRule = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= rules.length) return;
    setRules((items) => arrayMove(items, index, newIndex));
  };

  return (
    <>
      <Header setUserDataOutside={() => {}} />

      <main className="container mx-auto px-4 md:px-8 mt-14 max-w-6xl pb-6">
        <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0 mb-6">
            <div>
              <h3 className="text-xl font-semibold mb-1">Community Rules Management</h3>
              <p className="text-sm text-muted-foreground">Create and manage community guidelines for users. Drag to reorder.</p>
            </div>
            <Button onClick={openCreateDialog} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Rule
            </Button>
          </div>

          {/* Rules List */}
          {rules.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={rules.map(r => r.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-4">
                  {rules.map((rule, index) => (
                    <SortableItem
                      key={rule.id}
                      rule={rule}
                      index={index}
                      totalItems={rules.length}  // Add this
                      onEdit={() => openEditDialog(rule)}
                      onDelete={() => deleteRule(rule.id)}
                      onMove={(direction) => moveRule(index, direction)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
              <Flag className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-lg font-medium text-muted-foreground">No rules yet.</p>
              <p className="text-sm text-muted-foreground">Add your first community rule.</p>
            </div>
          )}

          {/* Create/Edit Dialog */}
          <Dialog open={isCreateDialogOpen} onOpenChange={closeDialog}>
            <DialogContent className="sm:max-w-lg rounded-lg">
              <DialogHeader>
                <DialogTitle>{editingRule ? "Edit Rule" : "Add New Rule"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <label className="text-sm font-medium">Rule Title</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., No Toxicity"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Rule Content</label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Describe the rule..."
                    rows={4}
                    className="mt-1"
                  />
                </div>
              </div>
              <DialogFooter className="flex flex-col sm:flex-row gap-2">
                <DialogClose asChild>
                  <Button variant="ghost" className="w-full sm:w-auto">Cancel</Button>
                </DialogClose>
                <Button onClick={saveRule} className="w-full sm:w-auto">
                  {editingRule ? "Update Rule" : "Add Rule"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </>
  );
}