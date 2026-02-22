import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Tag, Loader2, Plus } from "lucide-react";

const PromoCodesManagement = () => {
  const [promoCodes, setPromoCodes] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newPromo, setNewPromo] = useState({
    code: '',
    discount_percent: 20,
    influencer_percent: 10,
    max_uses: 100,
    expiresInDays: 30
  });

  useEffect(() => {
    loadPromoCodes();
  }, []);

  const loadPromoCodes = async () => {
    try {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPromoCodes(data || []);
    } catch (error) {
      console.error('Error loading promo codes:', error);
      toast.error("Erreur lors du chargement des codes promo");
    } finally {
      setLoading(false);
    }
  };

  const createPromoCode = async () => {
    if (!newPromo.code.trim()) {
      toast.error("Code requis");
      return;
    }

    setIsCreating(true);
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + newPromo.expiresInDays);

      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('promo_codes')
        .insert({
          code: newPromo.code.toUpperCase(),
          discount_percent: newPromo.discount_percent,
          influencer_percent: newPromo.influencer_percent,
          max_uses: newPromo.max_uses,
          expires_at: expiresAt.toISOString(),
          created_by: user?.id
        });

      if (error) throw error;
      
      toast.success(`Code promo créé: ${newPromo.code}`);
      setNewPromo({ code: '', discount_percent: 20, influencer_percent: 10, max_uses: 100, expiresInDays: 30 });
      loadPromoCodes();
    } catch (error) {
      console.error('Error creating promo code:', error);
      toast.error("Erreur lors de la création");
    } finally {
      setIsCreating(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h3 className="text-lg font-semibold">Codes Promo</h3>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gradient-hero text-white">
              <Plus className="w-4 h-4 mr-2" />
              Créer un Code Promo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouveau Code Promo</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Code</Label>
                <Input
                  placeholder="SUMMER2025"
                  value={newPromo.code}
                  onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value })}
                />
              </div>
              <div>
                <Label>Réduction (%)</Label>
                <Input
                  type="number"
                  value={newPromo.discount_percent}
                  onChange={(e) => setNewPromo({ ...newPromo, discount_percent: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>Commission Influenceur (%)</Label>
                <Input
                  type="number"
                  value={newPromo.influencer_percent}
                  onChange={(e) => setNewPromo({ ...newPromo, influencer_percent: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>Utilisations max</Label>
                <Input
                  type="number"
                  value={newPromo.max_uses}
                  onChange={(e) => setNewPromo({ ...newPromo, max_uses: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>Expiration (jours)</Label>
                <Input
                  type="number"
                  value={newPromo.expiresInDays}
                  onChange={(e) => setNewPromo({ ...newPromo, expiresInDays: parseInt(e.target.value) })}
                />
              </div>
              <Button
                className="w-full gradient-hero text-white"
                onClick={createPromoCode}
                disabled={isCreating}
              >
                {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Tag className="w-4 h-4 mr-2" />}
                Créer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Réduction</TableHead>
              <TableHead>Commission Inf.</TableHead>
              <TableHead>Utilisations</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Expire le</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {promoCodes.map((promo) => (
              <TableRow key={promo.id}>
                <TableCell className="font-mono font-bold">{promo.code}</TableCell>
                <TableCell>{promo.discount_percent}%</TableCell>
                <TableCell>{promo.influencer_percent}%</TableCell>
                <TableCell>
                  {promo.current_uses} / {promo.max_uses || '∞'}
                </TableCell>
                <TableCell>
                  {promo.max_uses && promo.current_uses >= promo.max_uses ? (
                    <Badge variant="outline" className="bg-red-500/10 text-red-500">Épuisé</Badge>
                  ) : new Date(promo.expires_at) < new Date() ? (
                    <Badge variant="outline" className="bg-red-500/10 text-red-500">Expiré</Badge>
                  ) : (
                    <Badge variant="outline" className="bg-green-500/10 text-green-500">Actif</Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(promo.expires_at).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};

export default PromoCodesManagement;