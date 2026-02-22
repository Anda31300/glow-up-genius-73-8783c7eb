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
import { Gift, Loader2, Plus } from "lucide-react";

const GiftCardsManagement = () => {
  const [giftCards, setGiftCards] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newCard, setNewCard] = useState({ credits: 100, expiresInDays: 30 });

  useEffect(() => {
    loadGiftCards();
  }, []);

  const loadGiftCards = async () => {
    try {
      const { data, error } = await supabase
        .from('gift_cards')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGiftCards(data || []);
    } catch (error) {
      console.error('Error loading gift cards:', error);
      toast.error("Erreur lors du chargement des gift cards");
    } finally {
      setLoading(false);
    }
  };

  const createGiftCard = async () => {
    setIsCreating(true);
    try {
      const code = `GIFT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + newCard.expiresInDays);

      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('gift_cards')
        .insert({
          code,
          credits: newCard.credits,
          expires_at: expiresAt.toISOString(),
          created_by: user?.id
        });

      if (error) throw error;
      
      toast.success(`Gift card créée: ${code}`);
      loadGiftCards();
    } catch (error) {
      console.error('Error creating gift card:', error);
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
        <h3 className="text-lg font-semibold">Gift Cards</h3>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gradient-hero text-white">
              <Plus className="w-4 h-4 mr-2" />
              Créer une Gift Card
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouvelle Gift Card</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Crédits</Label>
                <Input
                  type="number"
                  value={newCard.credits}
                  onChange={(e) => setNewCard({ ...newCard, credits: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>Expiration (jours)</Label>
                <Input
                  type="number"
                  value={newCard.expiresInDays}
                  onChange={(e) => setNewCard({ ...newCard, expiresInDays: parseInt(e.target.value) })}
                />
              </div>
              <Button
                className="w-full gradient-hero text-white"
                onClick={createGiftCard}
                disabled={isCreating}
              >
                {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gift className="w-4 h-4 mr-2" />}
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
              <TableHead>Crédits</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Expire le</TableHead>
              <TableHead>Utilisé par</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {giftCards.map((card) => (
              <TableRow key={card.id}>
                <TableCell className="font-mono font-bold">{card.code}</TableCell>
                <TableCell>{card.credits}</TableCell>
                <TableCell>
                  {card.used_by ? (
                    <Badge variant="outline" className="bg-green-500/10 text-green-500">Utilisé</Badge>
                  ) : new Date(card.expires_at) < new Date() ? (
                    <Badge variant="outline" className="bg-red-500/10 text-red-500">Expiré</Badge>
                  ) : (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-500">Actif</Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(card.expires_at).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {card.used_by || '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};

export default GiftCardsManagement;