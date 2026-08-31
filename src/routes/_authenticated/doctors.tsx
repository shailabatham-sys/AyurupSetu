import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  PhoneOff,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  experience_years: number;
  languages: string[];
  fee: number;
  rating: number;
  bio: string | null;
  is_online: boolean;
};

export const Route = createFileRoute("/_authenticated/doctors")({
  head: () => ({
    meta: [
      { title: "Consult an Ayurvedic Doctor on Video — AyurSetu" },
      {
        name: "description",
        content:
          "Browse certified Ayurvedic doctors by specialty, experience and language, then start a video consultation from your AyurSetu account.",
      },
      { property: "og:title", content: "Consult an Ayurvedic Doctor on Video — AyurSetu" },
      {
        property: "og:description",
        content: "Book and join a video consultation with an Ayurvedic vaidya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DoctorsPage,
});

function DoctorsPage() {
  const queryClient = useQueryClient();
  const [inCall, setInCall] = useState<Doctor | null>(null);

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("doctors")
        .select("*")
        .order("rating", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Doctor[];
    },
  });

  const book = useMutation({
    mutationFn: async (doctor: Doctor) => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Please sign in again.");
      const { error } = await supabase
        .from("consultations")
        .insert({ user_id: userId, doctor_id: doctor.id, status: "scheduled" });
      if (error) throw error;
      return doctor;
    },
    onSuccess: (doctor) => {
      queryClient.invalidateQueries({ queryKey: ["consultations"] });
      setInCall(doctor);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-secondary-foreground">
        <Stethoscope className="size-3.5" /> Step 4
      </span>
      <h1 className="mt-4 font-display text-4xl font-semibold text-foreground">
        Consult an Ayurvedic doctor
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Pick a vaidya and start a video consultation. Your assessment is shared with the doctor when
        the call begins.
      </p>

      {isLoading && (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-60 rounded-3xl" />
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doctor) => (
          <article
            key={doctor.id}
            className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-leaf-gradient font-display text-lg font-semibold text-leaf-foreground">
                {doctor.name.split(" ")[1]?.[0] ?? "A"}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
                  doctor.is_online
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    doctor.is_online ? "bg-primary" : "bg-muted-foreground",
                  )}
                />
                {doctor.is_online ? "Online now" : "Available later"}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">{doctor.name}</h2>
            <p className="text-sm text-primary">{doctor.specialty}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
              {doctor.bio}
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center text-xs">
              <div>
                <dt className="text-muted-foreground">Experience</dt>
                <dd className="font-semibold text-foreground">{doctor.experience_years} yrs</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Rating</dt>
                <dd className="inline-flex items-center gap-1 font-semibold text-foreground">
                  <Star className="size-3 fill-current text-gold" />
                  {doctor.rating}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Fee</dt>
                <dd className="font-semibold text-foreground">₹{doctor.fee}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Speaks {doctor.languages.join(", ")}
            </p>
            <Button
              className="mt-4"
              onClick={() => book.mutate(doctor)}
              disabled={book.isPending}
            >
              <Video className="size-4" /> Start video call
            </Button>
          </article>
        ))}
      </div>

      <VideoCallDialog doctor={inCall} onClose={() => setInCall(null)} />
    </div>
  );
}

function VideoCallDialog({ doctor, onClose }: { doctor: Doctor | null; onClose: () => void }) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  useEffect(() => {
    if (!doctor) return;
    setSeconds(0);
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [doctor]);

  if (!doctor) return null;

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl overflow-hidden border-none bg-hero-gradient p-0">
        <DialogTitle className="sr-only">Video consultation with {doctor.name}</DialogTitle>
        <div className="flex flex-col">
          <div className="relative flex h-72 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-primary-foreground/15 font-display text-3xl font-semibold text-primary-foreground">
                {doctor.name.split(" ")[1]?.[0] ?? "A"}
              </div>
              <p className="mt-4 font-display text-xl font-semibold text-primary-foreground">
                {doctor.name}
              </p>
              <p className="text-sm text-primary-foreground/70">{doctor.specialty}</p>
              <p className="mt-2 text-sm text-primary-foreground/80">
                Connected · {minutes}:{secs}
              </p>
            </div>
            <div className="absolute bottom-4 right-4 flex h-24 w-32 items-center justify-center rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 text-xs text-primary-foreground/70">
              {cameraOff ? "Camera off" : "You"}
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 bg-card px-6 py-5">
            <Button
              variant={muted ? "secondary" : "outline"}
              size="icon"
              className="size-12 rounded-full"
              onClick={() => setMuted((value) => !value)}
              aria-label="Toggle microphone"
            >
              {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            </Button>
            <Button
              variant={cameraOff ? "secondary" : "outline"}
              size="icon"
              className="size-12 rounded-full"
              onClick={() => setCameraOff((value) => !value)}
              aria-label="Toggle camera"
            >
              {cameraOff ? <CameraOff className="size-5" /> : <Camera className="size-5" />}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              className="size-12 rounded-full"
              onClick={onClose}
              aria-label="End call"
            >
              <PhoneOff className="size-5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
