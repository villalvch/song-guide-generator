"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactElement } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MusicNoteTwoToneIcon from "@mui/icons-material/MusicNoteTwoTone";
import GraphicEqTwoToneIcon from "@mui/icons-material/GraphicEqTwoTone";
import HomeTwoToneIcon from "@mui/icons-material/HomeTwoTone";
import ArrowBackIosNewTwoToneIcon from "@mui/icons-material/ArrowBackIosNewTwoTone";
import ArrowForwardIosTwoToneIcon from "@mui/icons-material/ArrowForwardIosTwoTone";
import type { GuideLine, SongGuide, SongSection, SongSummary } from "@/data/song";

const InfoChips = ({ guide, tempo, onTempoClick }: { guide: SongGuide; tempo?: number; onTempoClick?: () => void }) => {
  type ChipDefinition = {
    key: string;
    label: string;
    icon?: ReactElement;
    onClick?: () => void;
  };

  const chips: ChipDefinition[] = [];

  if (guide.key) {
    chips.push({ key: "key", label: `Key: ${guide.key}` });
  }

  const effectiveTempo = tempo ?? guide.tempo;
  if (typeof effectiveTempo === "number") {
    chips.push({ key: "tempo", label: `${effectiveTempo} BPM`, icon: <GraphicEqTwoToneIcon fontSize="small" />, onClick: onTempoClick });
  }

  if (guide.timeSignature) {
    chips.push({ key: "time", label: `Time: ${guide.timeSignature}` });
  }

  if (guide.album) {
    chips.push({ key: "album", label: guide.album });
  }

  return (
    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          icon={chip.icon}
          label={chip.label}
          variant="outlined"
          clickable={Boolean(chip.onClick)}
          onClick={chip.onClick}
          sx={{
            borderColor: "rgba(255, 255, 255, 0.24)",
            color: "rgba(255, 255, 255, 0.92)",
            ".MuiChip-icon": { color: "rgba(255, 255, 255, 0.72)" },
            transition: "transform 0.18s ease, box-shadow 0.18s ease",
            ...(chip.onClick
              ? {
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 16px rgba(0,0,0,0.35)",
                  },
                }
              : {}),
          }}
        />
      ))}
    </Stack>
  );
};

const ProgressionPanel = ({ label, progression, icon }: { label: string; progression: string; icon: ReactElement }) => (
  <Box
    sx={{
      border: "1px solid rgba(255, 255, 255, 0.12)",
      borderRadius: 2,
      background: "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
      p: 1.5,
      minHeight: 64,
      display: "flex",
      flexDirection: "column",
      gap: 0.5,
    }}
  >
    <Stack direction="row" spacing={1} alignItems="center">
      {icon}
      <Typography
        variant="subtitle2"
        sx={{
          letterSpacing: "0.2em",
          fontSize: { xs: "0.9rem", md: "1rem" },
          textTransform: "uppercase",
        }}
      >
        {label}
      </Typography>
    </Stack>
    <Typography
      variant="body1"
      sx={{
        fontFamily: 'var(--font-geist-mono), "Roboto Mono", "Fira Code", monospace',
        fontSize: { xs: "1.05rem", md: "1.25rem" },
        letterSpacing: "0.06em",
        lineHeight: { xs: 1.6, md: 1.7 },
      }}
    >
      {progression}
    </Typography>
  </Box>
);

const ArrangementLine = ({ line }: { line: GuideLine }) => {
  const isInstrumental = !line.lyric;

  return (
    <Stack spacing={1.25} sx={{ position: "relative" }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography
          variant="body1"
          sx={{
            fontStyle: isInstrumental ? "italic" : "normal",
            color: isInstrumental ? "text.secondary" : "text.primary",
            letterSpacing: isInstrumental ? "0.12em" : "0.02em",
            fontSize: { xs: "1.25rem", md: "1.75rem" },
            lineHeight: { xs: 1.75, md: 1.8 },
          }}
        >
          {line.lyric ?? "Instrumental figure"}
        </Typography>
        {line.repeat && <Chip size="small" label={`Repeat ${line.repeat}`} variant="outlined" sx={{ borderColor: "rgba(255, 255, 255, 0.24)", color: "#fff" }} />}
      </Stack>
      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: line.bass ? { xs: "1fr", md: "minmax(0, 2fr) minmax(0, 1fr)" } : "1fr",
        }}
      >
        <ProgressionPanel label="Guitar" progression={line.guitar} icon={<MusicNoteTwoToneIcon fontSize="small" />} />
        {line.bass && <ProgressionPanel label="Bass" progression={line.bass} icon={<GraphicEqTwoToneIcon fontSize="small" />} />}
      </Box>
      {line.annotation && (
        <Typography variant="caption" color="text.secondary">
          {line.annotation}
        </Typography>
      )}
    </Stack>
  );
};

const SectionCard = ({ section }: { section: SongSection }) => (
  <Card>
    <CardContent>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="overline" sx={{ letterSpacing: "0.32em", color: "text.secondary" }}>
            {section.id.toUpperCase()}
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1}>
            <Typography variant="h5" component="h2">
              {section.name}
            </Typography>
            {section.description && (
              <Typography variant="body2" color="text.secondary">
                {section.description}
              </Typography>
            )}
          </Stack>
        </Box>
        {Array.isArray(section.lines) && section.lines.length > 0 ? (
          <>
            <Divider flexItem sx={{ opacity: 0.4 }} />
            <Stack component="ul" spacing={2.75} sx={{ listStyle: "none", p: 0, m: 0 }}>
              {section.lines.map((line, idx) => (
                <Box key={`${section.id}-${idx}`} component="li">
                  <ArrangementLine line={line} />
                </Box>
              ))}
            </Stack>
          </>
        ) : null}
      </Stack>
    </CardContent>
  </Card>
);

type SongGuideProps = {
  slug: string;
  guide: SongGuide;
  navigation?: {
    previous?: SongSummary;
    next?: SongSummary;
  };
  setlistId?: string;
};

const useMetronomeBeats = (timeSignature?: string) =>
  useMemo(() => {
    const [rawBeats] = (timeSignature ?? "4/4").split("/");
    const parsed = Number.parseInt(rawBeats ?? "4", 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 4;
  }, [timeSignature]);

const Metronome = ({ tempo, timeSignature }: { tempo?: number; timeSignature?: string }) => {
  const beatsPerBar = useMetronomeBeats(timeSignature);
  const [activeBeat, setActiveBeat] = useState(0);
  const beatIndexes = useMemo(() => Array.from({ length: beatsPerBar }, (_, index) => index), [beatsPerBar]);

  useEffect(() => {
    setActiveBeat(0);
  }, [beatsPerBar, tempo]);

  useEffect(() => {
    const effectiveTempo = tempo && tempo > 0 ? tempo : 120;
    const interval = 60000 / effectiveTempo;

    const timer = window.setInterval(() => {
      setActiveBeat((previous) => (previous + 1) % beatsPerBar);
    }, interval);

    return () => window.clearInterval(timer);
  }, [tempo, beatsPerBar]);

  return (
    <Box
      sx={{
        position: "fixed",
        top: "24px",
        left: 0,
        alignSelf: "flex-start",
        zIndex: 20,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 2,
        py: 1.25,
        borderRadius: 999,
        border: "1px solid rgba(255,255,255,0.12)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
        boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
        backdropFilter: "blur(10px)",
        minWidth: 220,
      }}
      aria-live="polite"
    >
      <Stack direction="row" spacing={1.25} justifyContent="center" alignItems="center" flex={1}>
        {beatIndexes.map((index) => (
          <Box
            key={index}
            sx={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              transition: "transform 0.18s ease, background-color 0.12s ease, box-shadow 0.18s ease",
              backgroundColor: index === activeBeat ? "primary.main" : "rgba(255,255,255,0.28)",
              boxShadow: index === activeBeat ? "0 0 0 6px rgba(255,255,255,0.12)" : "none",
              transform: index === activeBeat ? "scale(1.22)" : "scale(0.94)",
            }}
          />
        ))}
      </Stack>
    </Box>
  );
};

const TempoEditorDialog = ({
  open,
  slug,
  tempo,
  onTempoChange,
  onClose,
}: {
  open: boolean;
  slug: string;
  tempo: number;
  onTempoChange: (tempo: number) => void;
  onClose: () => void;
}) => {
  const [value, setValue] = useState<string>(() => tempo.toString());
  const [isSaving, setIsSaving] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    if (open) {
      setValue(tempo.toString());
    }
  }, [tempo, open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedTempo = Number(value);

    if (!Number.isFinite(parsedTempo) || parsedTempo <= 0) {
      setSnackbar({ open: true, message: "Enter a tempo greater than zero.", severity: "error" });
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/songs/${slug}/tempo`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tempo: parsedTempo }),
      });

      const data = (await response.json().catch(() => ({}))) as { tempo?: number; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to update tempo.");
      }

      const updatedTempo = typeof data.tempo === "number" ? data.tempo : parsedTempo;
      onTempoChange(updatedTempo);
      setSnackbar({ open: true, message: `Tempo updated to ${updatedTempo} BPM`, severity: "success" });
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update tempo.";
      setSnackbar({ open: true, message, severity: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSnackbarClose = () => setSnackbar((prev) => ({ ...prev, open: false }));

  return (
    <>
      <Dialog
        open={open}
        onClose={(_: unknown, reason: "backdropClick" | "escapeKeyDown") => {
          if (isSaving && reason === "backdropClick") {
            return;
          }
          onClose();
        }}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: "1px solid rgba(255,255,255,0.16)",
            background: "linear-gradient(135deg, rgba(18,18,18,0.96), rgba(24,24,24,0.88))",
          },
        }}
      >
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <DialogTitle sx={{ letterSpacing: "0.22em", textTransform: "uppercase" }}>Update Tempo</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Adjust the song tempo to keep the metronome and guide in sync.
              </Typography>
              <TextField
                autoFocus
                label="Tempo (BPM)"
                type="number"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                inputProps={{ min: 40, max: 260, step: 1, inputMode: "numeric" }}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert severity={snackbar.severity} variant="filled" onClose={handleSnackbarClose}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

const SongNavigation = ({ navigation, setlistId: propSetlistId }: { navigation?: SongGuideProps["navigation"]; setlistId?: string }) => {
  const searchParams = useSearchParams();
  // Prefer explicit prop or URL param; otherwise, fallback to remembered selection in localStorage
  let setlistId = propSetlistId ?? searchParams.get("setlist") ?? undefined;
  if (!setlistId && typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem("tabula.selectedSetListId");
      if (stored) setlistId = stored;
    } catch {
      // ignore
    }
  }
  const previousSong = navigation?.previous;
  const nextSong = navigation?.next;

  const makeHref = (slug: string) => (setlistId ? `/songs/${slug}?setlist=${encodeURIComponent(setlistId)}` : `/songs/${slug}`);

  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }}>
      <Button component={Link} href="/" variant="outlined" startIcon={<HomeTwoToneIcon fontSize="small" />} sx={{ letterSpacing: "0.18em", textTransform: "uppercase" }}>
        Home
      </Button>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="flex-end" alignItems="center">
        {previousSong ? (
          <Button
            component={Link}
            href={makeHref(previousSong.slug)}
            variant="outlined"
            startIcon={<ArrowBackIosNewTwoToneIcon fontSize="inherit" />}
            sx={{ letterSpacing: "0.14em", textTransform: "uppercase", maxWidth: 280 }}
          >
            Prev · {previousSong.title}
          </Button>
        ) : (
          <Button
            disabled
            variant="outlined"
            startIcon={<ArrowBackIosNewTwoToneIcon fontSize="inherit" />}
            sx={{ letterSpacing: "0.14em", textTransform: "uppercase", maxWidth: 280 }}
          >
            No previous song
          </Button>
        )}
        {nextSong ? (
          <Button
            component={Link}
            href={makeHref(nextSong.slug)}
            variant="contained"
            endIcon={<ArrowForwardIosTwoToneIcon fontSize="inherit" />}
            sx={{ letterSpacing: "0.14em", textTransform: "uppercase", maxWidth: 280 }}
          >
            Next · {nextSong.title}
          </Button>
        ) : (
          <Button
            disabled
            variant="contained"
            endIcon={<ArrowForwardIosTwoToneIcon fontSize="inherit" />}
            sx={{ letterSpacing: "0.14em", textTransform: "uppercase", maxWidth: 280 }}
          >
            No next song
          </Button>
        )}
      </Stack>
    </Stack>
  );
};

export default function SongGuideView({ slug, guide, navigation }: SongGuideProps) {
  const [tempo, setTempo] = useState<number>(guide.tempo ?? 120);
  const [isTempoDialogOpen, setTempoDialogOpen] = useState(false);

  useEffect(() => {
    setTempo(guide.tempo ?? 120);
  }, [guide.tempo, slug]);

  const handleTempoChipClick = () => setTempoDialogOpen(true);
  const handleTempoDialogClose = () => setTempoDialogOpen(false);

  return (
    <Box
      sx={{
        maxWidth: { xs: "100%", md: 1100, xl: 1320 },
        mx: "auto",
        px: { xs: 2, sm: 4, lg: 6 },
        py: { xs: 4, md: 6 },
      }}
    >
      <TempoEditorDialog open={isTempoDialogOpen} slug={slug} tempo={tempo} onTempoChange={setTempo} onClose={handleTempoDialogClose} />
      <Stack spacing={4}>
        <SongNavigation navigation={navigation} />
        <Stack spacing={2.5} alignItems="flex-start">
          <Typography variant="h2" component="h1" sx={{ letterSpacing: "0.18em" }}>
            {guide.title}
          </Typography>
          <Typography variant="subtitle1" sx={{ letterSpacing: "0.3em", textTransform: "uppercase" }}>
            {guide.artist}
          </Typography>
          <InfoChips guide={guide} tempo={tempo} onTempoClick={handleTempoChipClick} />
          <Metronome tempo={tempo} timeSignature={guide.timeSignature} />
        </Stack>
        <Stack spacing={3.5}>
          {guide.sections.map((section) => (
            <SectionCard key={section.id} section={section} />
          ))}
        </Stack>
        <Divider flexItem sx={{ opacity: 0.24 }} />
        <SongNavigation navigation={navigation} />
      </Stack>
    </Box>
  );
}
