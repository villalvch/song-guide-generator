"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactElement } from "react";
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
import PlayArrowTwoToneIcon from "@mui/icons-material/PlayArrowTwoTone";
import PauseTwoToneIcon from "@mui/icons-material/PauseTwoTone";
import RestartAltTwoToneIcon from "@mui/icons-material/RestartAltTwoTone";
import EditNoteTwoToneIcon from "@mui/icons-material/EditNoteTwoTone";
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

const ProgressionPanel = ({ label, progression, icon, onEdit }: { label: string; progression: string; icon: ReactElement; onEdit?: () => void }) => {
  return (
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
        position: "relative",
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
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
        {onEdit && (
          <Button size="small" startIcon={<EditNoteTwoToneIcon fontSize="small" />} onClick={onEdit} sx={{ minWidth: "auto", px: 1, py: 0.5 }}>
            Edit
          </Button>
        )}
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
};

const ArrangementLine = ({
  line,
  isActive,
  lineRef,
  onClick,
  onRepeatEdit,
  repeatMultiplier,
  progress,
  onAnnotationEdit,
  annotation,
  onProgressionEdit,
  guitar,
  bass,
}: {
  line: GuideLine;
  isActive?: boolean;
  lineRef?: (el: HTMLDivElement | null) => void;
  onClick?: () => void;
  onRepeatEdit?: (multiplier: number) => void;
  repeatMultiplier?: number;
  progress?: number;
  onAnnotationEdit?: () => void;
  annotation?: string;
  onProgressionEdit?: (type: "guitar" | "bass") => void;
  guitar?: string;
  bass?: string;
}) => {
  const isInstrumental = !line.lyric;

  // Contar los "/" en la lírica para calcular el multiplicador sugerido
  // Busca "/" que están solos o seguidos de espacios (no como parte de frases)
  const countSlashesInLyric = (lyric: string | undefined): number => {
    if (!lyric) return 1;
    // Contar "/" que están solos, representan compases adicionales
    // Ejemplo: "Na na na / / / / / / /" = 1 (na na na) + 7 (slashes) = 8 compases
    const slashPattern = /(?:^|\s)\/(?:\s|$)/g;
    const slashCount = (lyric.match(slashPattern) || []).length;
    return slashCount > 0 ? slashCount + 1 : 1;
  };

  const suggestedMultiplier = countSlashesInLyric(line.lyric);
  const currentMultiplier = repeatMultiplier ?? suggestedMultiplier;

  return (
    <Stack
      ref={lineRef}
      spacing={1.25}
      sx={{
        position: "relative",
        transition: "all 0.3s ease",
        p: 1.5,
        borderRadius: 2,
        border: isActive ? "2px solid" : "2px solid transparent",
        borderColor: isActive ? "primary.main" : "transparent",
        backgroundColor: isActive ? "rgba(33, 150, 243, 0.08)" : "transparent",
        boxShadow: isActive ? "0 0 16px rgba(33, 150, 243, 0.25)" : "none",
        overflow: "hidden",
      }}
    >
      {/* Progress bar */}
      {isActive && progress !== undefined && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "4px",
            width: `${progress}%`,
            backgroundColor: "primary.main",
            transition: "width 0.1s linear",
            zIndex: 1,
            boxShadow: "0 0 8px rgba(33, 150, 243, 0.6)",
          }}
        />
      )}
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
        sx={{
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          onClick={onClick}
          sx={{
            cursor: onClick ? "pointer" : "default",
            flex: 1,
            "&:hover": onClick
              ? {
                  opacity: 0.8,
                }
              : {},
          }}
        >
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

        {/* Controles de repetición para la línea/letra */}
        {onRepeatEdit && (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Typography variant="caption" sx={{ opacity: 0.7, fontSize: "0.7rem", mr: 0.5 }}>
              Duration:
            </Typography>
            {[1, 2, 3, 4, 6, 8].map((num) => (
              <Button
                key={num}
                size="small"
                variant={currentMultiplier === num ? "contained" : "outlined"}
                onClick={(e) => {
                  e.stopPropagation();
                  onRepeatEdit(num);
                }}
                sx={{
                  minWidth: 32,
                  height: 26,
                  fontSize: "0.65rem",
                  padding: "2px 6px",
                  opacity: currentMultiplier === num ? 1 : 0.6,
                }}
              >
                {num === 1 ? "1x" : `${num}x`}
              </Button>
            ))}
          </Stack>
        )}
      </Stack>
      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: line.bass || bass ? { xs: "1fr", md: "1fr 1fr" } : "1fr",
        }}
      >
        <ProgressionPanel
          label="Guitar"
          progression={guitar || line.guitar}
          icon={<MusicNoteTwoToneIcon fontSize="small" />}
          onEdit={onProgressionEdit ? () => onProgressionEdit("guitar") : undefined}
        />
        {(line.bass || bass) && (
          <ProgressionPanel
            label="Bass"
            progression={bass || line.bass || ""}
            icon={<GraphicEqTwoToneIcon fontSize="small" />}
            onEdit={onProgressionEdit ? () => onProgressionEdit("bass") : undefined}
          />
        )}
      </Box>
      {(annotation || line.annotation) && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
            {annotation || line.annotation}
          </Typography>
          <Button size="small" startIcon={<EditNoteTwoToneIcon fontSize="small" />} onClick={onAnnotationEdit} sx={{ minWidth: "auto", px: 1 }}>
            Edit
          </Button>
        </Box>
      )}
      {!annotation && !line.annotation && (
        <Button size="small" startIcon={<EditNoteTwoToneIcon fontSize="small" />} onClick={onAnnotationEdit} sx={{ alignSelf: "flex-start", px: 1 }}>
          Add Note
        </Button>
      )}
    </Stack>
  );
};

const SectionCard = ({
  section,
  lineRefs,
  currentLineInSection,
  isAutoScrolling,
  onLineClick,
  onRepeatEdit,
  lineRepeatMultipliers,
  currentLineProgress,
  onAnnotationEdit,
  lineAnnotations,
  onProgressionEdit,
  lineProgressions,
}: {
  section: SongSection;
  lineRefs: (el: HTMLDivElement | null, sectionId: string, lineIndex: number) => void;
  currentLineInSection?: number;
  isAutoScrolling: boolean;
  onLineClick?: (sectionId: string, lineIndex: number) => void;
  onRepeatEdit?: (sectionId: string, lineIndex: number, multiplier: number) => void;
  lineRepeatMultipliers?: Map<string, number>;
  currentLineProgress?: number;
  onAnnotationEdit?: (sectionId: string, lineIndex: number) => void;
  lineAnnotations?: Map<string, string>;
  onProgressionEdit?: (sectionId: string, lineIndex: number, type: "guitar" | "bass") => void;
  lineProgressions?: Map<string, { guitar?: string; bass?: string }>;
}) => (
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
              {section.lines.map((line, idx) => {
                const lineKey = `${section.id}-${idx}`;
                const repeatMultiplier = lineRepeatMultipliers?.get(lineKey);
                const annotation = lineAnnotations?.get(lineKey);
                const progressions = lineProgressions?.get(lineKey);
                const isCurrentLine = isAutoScrolling && currentLineInSection === idx;

                return (
                  <Box key={lineKey} component="li">
                    <ArrangementLine
                      line={line}
                      isActive={isCurrentLine}
                      lineRef={(el) => lineRefs(el, section.id, idx)}
                      onClick={onLineClick ? () => onLineClick(section.id, idx) : undefined}
                      onRepeatEdit={onRepeatEdit ? (mult) => onRepeatEdit(section.id, idx, mult) : undefined}
                      repeatMultiplier={repeatMultiplier}
                      progress={isCurrentLine ? currentLineProgress : undefined}
                      onAnnotationEdit={onAnnotationEdit ? () => onAnnotationEdit(section.id, idx) : undefined}
                      annotation={annotation}
                      onProgressionEdit={onProgressionEdit ? (type) => onProgressionEdit(section.id, idx, type) : undefined}
                      guitar={progressions?.guitar}
                      bass={progressions?.bass}
                    />
                  </Box>
                );
              })}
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

const MetronomeAndAutoScroll = ({
  tempo,
  timeSignature,
  isAutoScrolling,
  currentSectionIndex,
  totalSections,
  onPlayPause,
  onReset,
}: {
  tempo?: number;
  timeSignature?: string;
  isAutoScrolling: boolean;
  currentSectionIndex: number;
  totalSections: number;
  onPlayPause: () => void;
  onReset: () => void;
}) => {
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
        zIndex: 20,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        px: 2.5,
        py: 2,
        borderRadius: 3,
        border: "1px solid rgba(255,255,255,0.12)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
        boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
        backdropFilter: "blur(10px)",
        minWidth: 240,
      }}
    >
      {/* Metronome */}
      <Box aria-live="polite">
        <Typography variant="caption" sx={{ letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.7, mb: 1, display: "block" }}>
          Tempo
        </Typography>
        <Stack direction="row" spacing={1.25} justifyContent="center" alignItems="center">
          {beatIndexes.map((index) => (
            <Box
              key={index}
              sx={{
                width: 32,
                height: 32,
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

      <Divider sx={{ opacity: 0.3 }} />

      {/* Auto-Scroll Controls */}
      <Box>
        <Typography variant="caption" sx={{ letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.7, mb: 1, display: "block" }}>
          Auto-Scroll
        </Typography>
        <Stack direction="row" spacing={1} mb={1}>
          <Button
            size="small"
            variant={isAutoScrolling ? "contained" : "outlined"}
            onClick={onPlayPause}
            startIcon={isAutoScrolling ? <PauseTwoToneIcon /> : <PlayArrowTwoToneIcon />}
            sx={{
              minWidth: 110,
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
            }}
          >
            {isAutoScrolling ? "Pause" : "Play"}
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={onReset}
            disabled={isAutoScrolling}
            sx={{
              minWidth: 50,
              fontSize: "0.75rem",
            }}
          >
            <RestartAltTwoToneIcon fontSize="small" />
          </Button>
        </Stack>
        {isAutoScrolling && (
          <Typography variant="caption" sx={{ opacity: 0.8, fontSize: "0.7rem" }}>
            Section: {currentSectionIndex + 1} / {totalSections}
          </Typography>
        )}
      </Box>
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
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentLineProgress, setCurrentLineProgress] = useState(0);
  const lineRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const autoScrollTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Estado para almacenar los multiplicadores de duración por línea
  const [lineRepeatMultipliers, setLineRepeatMultipliers] = useState<Map<string, number>>(new Map());
  // Estado para almacenar las anotaciones editadas por línea
  const [lineAnnotations, setLineAnnotations] = useState<Map<string, string>>(new Map());
  // Estado para almacenar las progresiones editadas por línea
  const [lineProgressions, setLineProgressions] = useState<Map<string, { guitar?: string; bass?: string }>>(new Map());
  // Estado para el diálogo de edición de anotaciones
  const [annotationDialog, setAnnotationDialog] = useState<{ open: boolean; sectionId?: string; lineIndex?: number; currentText?: string }>({
    open: false,
  });
  // Estado para el diálogo de edición de progresiones
  const [progressionDialog, setProgressionDialog] = useState<{
    open: boolean;
    sectionId?: string;
    lineIndex?: number;
    type?: "guitar" | "bass";
    currentText?: string;
  }>({
    open: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSnackbar, setSaveSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  // Cargar multiplicadores desde el JSON al montar el componente
  useEffect(() => {
    const initialMultipliers = new Map<string, number>();
    guide.sections.forEach((section) => {
      section.lines?.forEach((line, index) => {
        if (line.durationMultiplier && line.durationMultiplier !== 1) {
          const key = `${section.id}-${index}`;
          initialMultipliers.set(key, line.durationMultiplier);
        }
      });
    });
    setLineRepeatMultipliers(initialMultipliers);
  }, [guide]);

  // Cargar anotaciones desde el JSON al montar el componente
  useEffect(() => {
    const initialAnnotations = new Map<string, string>();
    guide.sections.forEach((section) => {
      section.lines?.forEach((line, index) => {
        if (line.annotation) {
          const key = `${section.id}-${index}`;
          initialAnnotations.set(key, line.annotation);
        }
      });
    });
    setLineAnnotations(initialAnnotations);
  }, [guide]);

  // Cargar progresiones desde el JSON al montar el componente
  useEffect(() => {
    const initialProgressions = new Map<string, { guitar?: string; bass?: string }>();
    guide.sections.forEach((section) => {
      section.lines?.forEach((line, index) => {
        const key = `${section.id}-${index}`;
        const progressions: { guitar?: string; bass?: string } = {};
        if (line.guitar) {
          progressions.guitar = line.guitar;
        }
        if (line.bass) {
          progressions.bass = line.bass;
        }
        if (progressions.guitar || progressions.bass) {
          initialProgressions.set(key, progressions);
        }
      });
    });
    setLineProgressions(initialProgressions);
  }, [guide]);

  useEffect(() => {
    setTempo(guide.tempo ?? 120);
  }, [guide.tempo, slug]);

  // Función para guardar cambios en el JSON
  const saveSongChanges = async (updatedMultipliers: Map<string, number>) => {
    setIsSaving(true);
    try {
      const multiplierObject: Record<string, number> = {};
      updatedMultipliers.forEach((value, key) => {
        multiplierObject[key] = value;
      });

      const response = await fetch(`/api/songs/${slug}/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          lineRepeatMultipliers: multiplierObject,
        }),
      });

      if (!response.ok) {
        setSaveSnackbar({ open: true, message: "Failed to save duration changes", severity: "error" });
      } else {
        setSaveSnackbar({ open: true, message: "Duration saved successfully", severity: "success" });
      }
    } catch (error) {
      console.error("Error saving changes:", error);
      setSaveSnackbar({ open: true, message: "Error saving changes", severity: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  // Handler para editar repeticiones de línea
  const handleRepeatEdit = (sectionId: string, lineIndex: number, multiplier: number) => {
    const key = `${sectionId}-${lineIndex}`;
    setLineRepeatMultipliers((prev) => {
      const newMap = new Map(prev);
      if (multiplier === 1) {
        newMap.delete(key);
      } else {
        newMap.set(key, multiplier);
      }

      // Guardar cambios en el servidor
      saveSongChanges(newMap);

      return newMap;
    });
  };

  // Handler para abrir el diálogo de edición de anotaciones
  const handleAnnotationEdit = (sectionId: string, lineIndex: number) => {
    const key = `${sectionId}-${lineIndex}`;
    const section = guide.sections.find((s) => s.id === sectionId);
    const currentText = lineAnnotations.get(key) || section?.lines?.[lineIndex]?.annotation || "";
    setAnnotationDialog({
      open: true,
      sectionId,
      lineIndex,
      currentText,
    });
  };

  // Handler para guardar la anotación editada
  const handleAnnotationSave = async (newText: string) => {
    if (!annotationDialog.sectionId || annotationDialog.lineIndex === undefined) return;

    const key = `${annotationDialog.sectionId}-${annotationDialog.lineIndex}`;
    setLineAnnotations((prev) => {
      const newMap = new Map(prev);
      if (newText.trim() === "") {
        newMap.delete(key);
      } else {
        newMap.set(key, newText);
      }
      return newMap;
    });

    // Guardar en el servidor
    setIsSaving(true);
    try {
      const annotationObject: Record<string, string> = {};
      lineAnnotations.forEach((value, key) => {
        annotationObject[key] = value;
      });
      // Agregar la nueva anotación
      if (newText.trim() !== "") {
        annotationObject[key] = newText;
      } else {
        delete annotationObject[key];
      }

      const response = await fetch(`/api/songs/${slug}/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          lineAnnotations: annotationObject,
        }),
      });

      if (!response.ok) {
        setSaveSnackbar({ open: true, message: "Failed to save annotation", severity: "error" });
      } else {
        setSaveSnackbar({ open: true, message: "Annotation saved successfully", severity: "success" });
      }
    } catch (error) {
      console.error("Error saving annotation:", error);
      setSaveSnackbar({ open: true, message: "Error saving annotation", severity: "error" });
    } finally {
      setIsSaving(false);
    }

    setAnnotationDialog({ open: false });
  };

  // Handler para abrir el diálogo de edición de progresiones
  const handleProgressionEdit = (sectionId: string, lineIndex: number, type: "guitar" | "bass") => {
    const key = `${sectionId}-${lineIndex}`;
    const section = guide.sections.find((s) => s.id === sectionId);
    const progressions = lineProgressions.get(key);
    const currentText =
      type === "guitar" ? progressions?.guitar || section?.lines?.[lineIndex]?.guitar || "" : progressions?.bass || section?.lines?.[lineIndex]?.bass || "";
    setProgressionDialog({
      open: true,
      sectionId,
      lineIndex,
      type,
      currentText,
    });
  };

  // Handler para guardar la progresión editada
  const handleProgressionSave = async (newText: string) => {
    if (!progressionDialog.sectionId || progressionDialog.lineIndex === undefined || !progressionDialog.type) return;

    const key = `${progressionDialog.sectionId}-${progressionDialog.lineIndex}`;
    const type = progressionDialog.type;

    setLineProgressions((prev) => {
      const newMap = new Map(prev);
      const existing = newMap.get(key) || {};
      if (newText.trim() === "") {
        // Eliminar el campo si está vacío
        if (type === "guitar") {
          delete existing.guitar;
        } else {
          delete existing.bass;
        }
        // Si no quedan campos, eliminar la entrada completa
        if (!existing.guitar && !existing.bass) {
          newMap.delete(key);
        } else {
          newMap.set(key, existing);
        }
      } else {
        // Actualizar el campo
        newMap.set(key, {
          ...existing,
          [type]: newText,
        });
      }
      return newMap;
    });

    // Guardar en el servidor
    setIsSaving(true);
    try {
      const progressionObject: Record<string, { guitar?: string; bass?: string }> = {};
      lineProgressions.forEach((value, mapKey) => {
        progressionObject[mapKey] = value;
      });
      // Aplicar el cambio actual
      const existing = progressionObject[key] || {};
      if (newText.trim() !== "") {
        progressionObject[key] = {
          ...existing,
          [type]: newText,
        };
      } else {
        if (type === "guitar") {
          delete existing.guitar;
        } else {
          delete existing.bass;
        }
        if (!existing.guitar && !existing.bass) {
          delete progressionObject[key];
        } else {
          progressionObject[key] = existing;
        }
      }

      const response = await fetch(`/api/songs/${slug}/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          lineProgressions: progressionObject,
        }),
      });

      if (!response.ok) {
        setSaveSnackbar({ open: true, message: "Failed to save progression", severity: "error" });
      } else {
        setSaveSnackbar({ open: true, message: "Progression saved successfully", severity: "success" });
      }
    } catch (error) {
      console.error("Error saving progression:", error);
      setSaveSnackbar({ open: true, message: "Error saving progression", severity: "error" });
    } finally {
      setIsSaving(false);
    }

    setProgressionDialog({ open: false });
  };

  // Crear un arreglo plano de todas las líneas con sus referencias
  const allLines = useMemo(() => {
    const lines: Array<{ sectionId: string; lineIndex: number; line: GuideLine; key: string }> = [];
    guide.sections.forEach((section) => {
      section.lines?.forEach((line, idx) => {
        lines.push({
          sectionId: section.id,
          lineIndex: idx,
          line: line,
          key: `${section.id}-${idx}`,
        });
      });
    });
    return lines;
  }, [guide.sections]);

  // Función para contar compases en una progresión
  const countBarsInProgression = (progression: string): number => {
    // Cuenta el número de | que aparecen (cada | representa el límite de un compás)
    const barDelimiters = (progression.match(/\|/g) || []).length;

    // El número de compases es aproximadamente barDelimiters - 1 (asumiendo formato | chord | chord |)
    // Pero si hay "x2" o "x4" al final, multiplicamos
    const repeatMatch = progression.match(/x(\d+)/i);
    const repeatFactor = repeatMatch ? parseInt(repeatMatch[1], 10) : 1;

    // Estimación: cada par de | representa un compás
    const estimatedBars = Math.max(1, Math.floor(barDelimiters / 2));

    return estimatedBars * repeatFactor;
  };

  // Función para obtener el factor de repetición de una línea
  const getRepeatFactor = (line: GuideLine): number => {
    if (!line.repeat) return 1;

    // Buscar números en el texto de repeat, ej: "Repeat 2", "x2", "2x"
    const match = line.repeat.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 2; // Por defecto 2 si no hay número específico
  };

  // Calcular duraciones acumulativas para todas las líneas
  const lineDurations = useMemo(() => {
    // Función para parsear timestamps en formato LRC "mm:ss.xx" a milisegundos
    const parseTimestamp = (timestamp: string | undefined): number | null => {
      if (!timestamp) return null;

      // Si ya es un número, asumimos que son milisegundos
      if (!isNaN(Number(timestamp))) {
        return Number(timestamp);
      }

      // Formato LRC: [mm:ss.xx] o mm:ss.xx
      const match = timestamp.match(/(\d+):(\d+)\.?(\d+)?/);
      if (match) {
        const minutes = parseInt(match[1], 10);
        const seconds = parseInt(match[2], 10);
        const hundredths = match[3] ? parseInt(match[3].padEnd(2, "0").substring(0, 2), 10) : 0;
        return (minutes * 60 + seconds) * 1000 + hundredths * 10;
      }

      return null;
    };

    // Función para contar slashes en la lírica que indican compases adicionales
    const countSlashesInLyric = (lyric: string | undefined): number => {
      if (!lyric) return 1;
      const slashPattern = /(?:^|\s)\/(?:\s|$)/g;
      const slashCount = (lyric.match(slashPattern) || []).length;
      return slashCount > 0 ? slashCount + 1 : 1;
    };

    // Verificar si todas las líneas tienen timestamps (modo preciso/karaoke)
    const allHaveTimestamps = allLines.every((line) => line.line.timestamp !== undefined);

    if (allHaveTimestamps) {
      // Modo preciso: usar timestamps
      return allLines.map((lineData, index) => {
        const startTime = parseTimestamp(lineData.line.timestamp) ?? 0;

        // Usar duración explícita si existe, sino calcular hasta el siguiente timestamp
        let duration: number;
        if (lineData.line.duration) {
          duration = lineData.line.duration;
        } else if (index < allLines.length - 1) {
          const nextStartTime = parseTimestamp(allLines[index + 1].line.timestamp) ?? startTime;
          duration = Math.max(1000, nextStartTime - startTime);
        } else {
          // Última línea: usar duración por defecto de 4 segundos
          duration = 4000;
        }

        return {
          start: startTime,
          end: startTime + duration,
          duration,
        };
      });
    }

    // Modo automático: calcular basándose en BPM y compases
    let cumulativeTime = 0;
    return allLines.map((lineData) => {
      const barsInLine = countBarsInProgression(lineData.line.guitar);
      const suggestedMultiplier = countSlashesInLyric(lineData.line.lyric);
      const lineKey = `${lineData.sectionId}-${lineData.lineIndex}`;
      const lyricMultiplier = lineRepeatMultipliers.get(lineKey) ?? suggestedMultiplier;
      const repeatFactor = getRepeatFactor(lineData.line);
      const totalBars = barsInLine * repeatFactor * lyricMultiplier;

      const [beatsPerBar] = (guide.timeSignature ?? "4/4").split("/");
      const beats = Number.parseInt(beatsPerBar ?? "4", 10);
      const barDurationMs = (beats * 60000) / tempo;

      const duration = totalBars * barDurationMs;
      const result = {
        start: cumulativeTime,
        end: cumulativeTime + duration,
        duration,
      };
      cumulativeTime += duration;
      return result;
    });
  }, [allLines, tempo, guide.timeSignature, lineRepeatMultipliers]);

  // Función para iniciar el auto-scroll
  const startAutoScroll = (fromLineIndex = 0) => {
    setIsAutoScrolling(true);
    setCurrentLineIndex(fromLineIndex);
    setCurrentLineProgress(0);

    // Ajustar el tiempo de inicio basándose en el índice de línea
    // Usar la duración acumulativa hasta la línea seleccionada
    const elapsedUntilLine = fromLineIndex > 0 ? lineDurations[fromLineIndex - 1].end : 0;
    startTimeRef.current = Date.now() - elapsedUntilLine;

    const updateScroll = () => {
      const elapsed = Date.now() - startTimeRef.current;

      // Encuentra la línea actual basada en el tiempo transcurrido usando las duraciones calculadas
      const currentIndex = lineDurations.findIndex((duration) => elapsed >= duration.start && elapsed < duration.end);

      if (currentIndex === -1 || currentIndex >= allLines.length) {
        // Termina el auto-scroll si hemos pasado todas las líneas
        stopAutoScroll();
        return;
      }

      setCurrentLineIndex(currentIndex);

      // Calcular el progreso de la línea actual (0-100%)
      const currentDuration = lineDurations[currentIndex];
      const lineElapsed = elapsed - currentDuration.start;
      const progress = Math.min(100, (lineElapsed / currentDuration.duration) * 100);
      setCurrentLineProgress(progress);

      // Scroll suave a la línea actual
      const lineKey = allLines[currentIndex]?.key;
      const element = lineKey ? lineRefs.current.get(lineKey) : null;
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }

      autoScrollTimerRef.current = window.setTimeout(updateScroll, 100);
    };

    updateScroll();
  };

  // Función para detener el auto-scroll
  const stopAutoScroll = () => {
    setIsAutoScrolling(false);
    setCurrentLineProgress(0);
    if (autoScrollTimerRef.current) {
      window.clearTimeout(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  };

  // Función para reiniciar el auto-scroll
  const resetAutoScroll = () => {
    stopAutoScroll();
    setCurrentLineIndex(0);
    const firstLineKey = allLines[0]?.key;
    const element = firstLineKey ? lineRefs.current.get(firstLineKey) : null;
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  // Limpiar el timer al desmontar
  useEffect(() => {
    return () => {
      if (autoScrollTimerRef.current) {
        window.clearTimeout(autoScrollTimerRef.current);
      }
    };
  }, []);

  // Reiniciar auto-scroll si cambia el tempo mientras está activo
  useEffect(() => {
    if (isAutoScrolling) {
      stopAutoScroll();
      startAutoScroll(currentLineIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineDurations]);

  const handleTempoChipClick = () => setTempoDialogOpen(true);
  const handleTempoDialogClose = () => setTempoDialogOpen(false);

  const setLineRef = (el: HTMLDivElement | null, sectionId: string, lineIndex: number) => {
    const key = `${sectionId}-${lineIndex}`;
    if (el) {
      lineRefs.current.set(key, el);
    } else {
      lineRefs.current.delete(key);
    }
  };

  // Manejar clic en una línea para saltar a ella
  const handleLineClick = (sectionId: string, lineIndex: number) => {
    // Encontrar el índice global de la línea clickeada
    const globalIndex = allLines.findIndex((line) => line.sectionId === sectionId && line.lineIndex === lineIndex);

    if (globalIndex !== -1) {
      // Detener el auto-scroll si está activo
      if (isAutoScrolling) {
        stopAutoScroll();
      }
      // Iniciar el auto-scroll desde la línea clickeada
      startAutoScroll(globalIndex);
    }
  };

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

      {/* Diálogo de edición de anotaciones */}
      <Dialog
        open={annotationDialog.open}
        onClose={() => setAnnotationDialog({ open: false })}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: "1px solid rgba(255,255,255,0.16)",
            background: "linear-gradient(135deg, rgba(18,18,18,0.96), rgba(24,24,24,0.88))",
          },
        }}
      >
        <Box
          component="form"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            const formData = new FormData(e.target as HTMLFormElement);
            const newText = formData.get("annotation") as string;
            handleAnnotationSave(newText);
          }}
          noValidate
        >
          <DialogTitle sx={{ letterSpacing: "0.22em", textTransform: "uppercase" }}>Edit Note</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Add or edit notes for this line. These will be saved and persist across sessions.
              </Typography>
              <TextField autoFocus name="annotation" label="Note" multiline rows={4} defaultValue={annotationDialog.currentText} fullWidth />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setAnnotationDialog({ open: false })} disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Diálogo de edición de progresiones musicales */}
      <Dialog
        open={progressionDialog.open}
        onClose={() => setProgressionDialog({ open: false })}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: "1px solid rgba(255,255,255,0.16)",
            background: "linear-gradient(135deg, rgba(18,18,18,0.96), rgba(24,24,24,0.88))",
          },
        }}
      >
        <Box
          component="form"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            const formData = new FormData(e.target as HTMLFormElement);
            const newText = formData.get("progression") as string;
            handleProgressionSave(newText);
          }}
          noValidate
        >
          <DialogTitle sx={{ letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Edit {progressionDialog.type === "guitar" ? "Guitar" : "Bass"} Progression
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Edit the chord progression for this line. Use standard notation (e.g., &quot;C | Am | F | G&quot;).
              </Typography>
              <TextField
                autoFocus
                name="progression"
                label={progressionDialog.type === "guitar" ? "Guitar Progression" : "Bass Progression"}
                multiline
                rows={3}
                defaultValue={progressionDialog.currentText}
                fullWidth
                sx={{
                  "& .MuiInputBase-input": {
                    fontFamily: 'var(--font-geist-mono), "Roboto Mono", "Fira Code", monospace',
                    letterSpacing: "0.06em",
                  },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setProgressionDialog({ open: false })} disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Combined Metronome and Auto-Scroll Controls */}
      <MetronomeAndAutoScroll
        tempo={tempo}
        timeSignature={guide.timeSignature}
        isAutoScrolling={isAutoScrolling}
        currentSectionIndex={currentLineIndex}
        totalSections={allLines.length}
        onPlayPause={isAutoScrolling ? stopAutoScroll : startAutoScroll}
        onReset={resetAutoScroll}
      />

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
        </Stack>
        <Stack spacing={3.5}>
          {guide.sections.map((section) => {
            // Encontrar si alguna línea de esta sección está activa
            const currentLine = allLines[currentLineIndex];
            const currentLineInSection = currentLine?.sectionId === section.id ? currentLine.lineIndex : undefined;

            return (
              <SectionCard
                key={section.id}
                section={section}
                lineRefs={setLineRef}
                currentLineInSection={currentLineInSection}
                isAutoScrolling={isAutoScrolling}
                onLineClick={handleLineClick}
                onRepeatEdit={handleRepeatEdit}
                lineRepeatMultipliers={lineRepeatMultipliers}
                currentLineProgress={currentLineProgress}
                onAnnotationEdit={handleAnnotationEdit}
                lineAnnotations={lineAnnotations}
                onProgressionEdit={handleProgressionEdit}
                lineProgressions={lineProgressions}
              />
            );
          })}
        </Stack>
        <Divider flexItem sx={{ opacity: 0.24 }} />
        <SongNavigation navigation={navigation} />
      </Stack>

      {/* Snackbar para feedback de guardado */}
      <Snackbar
        open={saveSnackbar.open}
        autoHideDuration={3000}
        onClose={() => setSaveSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={saveSnackbar.severity} variant="filled" onClose={() => setSaveSnackbar((prev) => ({ ...prev, open: false }))}>
          {saveSnackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
