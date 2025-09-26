"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";
import AddCircleTwoToneIcon from "@mui/icons-material/AddCircleTwoTone";
import DeleteForeverTwoToneIcon from "@mui/icons-material/DeleteForeverTwoTone";
import ArrowUpwardTwoToneIcon from "@mui/icons-material/ArrowUpwardTwoTone";
import ArrowDownwardTwoToneIcon from "@mui/icons-material/ArrowDownwardTwoTone";
import type { SetListRecord } from "@/data/setList";
import type { SongSummary } from "@/lib/songLibrary";

const listCardStyles = {
  flex: 1,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))",
};

export default function SetListCreator({ songs }: { songs: SongSummary[] }) {
  // Local storage key to remember the last chosen saved set list
  const LOCAL_SELECTED_KEY = "tabula.selectedSetListId";
  const [setList, setSetList] = useState<SongSummary[]>([]);
  const [setName, setSetName] = useState("Untitled Set");
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" | "info" | "warning" }>({
    open: false,
    message: "",
    severity: "success",
  });
  const [selectedSetListId, setSelectedSetListId] = useState<string | null>(null);
  const [librarySetLists, setLibrarySetLists] = useState<SetListRecord[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [baseline, setBaseline] = useState<{ id: string | null; name: string; songSlugs: string[] }>({
    id: null,
    name: "Untitled Set",
    songSlugs: [],
  });
  const [isDirty, setIsDirty] = useState<boolean>(false);

  const availableSongs = useMemo(() => songs.filter((song) => !setList.some((choice) => choice.slug === song.slug)), [songs, setList]);
  const selectedRecord = useMemo(
    () => (selectedSetListId ? librarySetLists.find((entry) => entry.id === selectedSetListId) : undefined),
    [librarySetLists, selectedSetListId]
  );

  const sortRecords = useCallback((records: SetListRecord[]) => {
    return [...records].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, []);

  const buildSetListFromSlugs = useCallback(
    (slugs: string[]) => {
      const matched: SongSummary[] = [];
      const missing: string[] = [];

      slugs.forEach((slug) => {
        const song = songs.find((candidate) => candidate.slug === slug);
        if (song) {
          matched.push(song);
        } else {
          missing.push(slug);
        }
      });

      return { matched, missing };
    },
    [songs]
  );

  const applySetListRecord = useCallback(
    (record: SetListRecord) => {
      const { matched, missing } = buildSetListFromSlugs(record.songSlugs);

      setSetList(matched);
      setSetName(record.name);
      setSelectedSetListId(record.id);
      setBaseline({ id: record.id, name: record.name, songSlugs: record.songSlugs });
      setIsDirty(false);

      if (missing.length > 0) {
        setSnackbar({
          open: true,
          message: `${missing.length} song${missing.length > 1 ? "s" : ""} were not found in the library and were skipped.`,
          severity: "warning",
        });
      }
    },
    [buildSetListFromSlugs]
  );

  useEffect(() => {
    let isMounted = true;

    const fetchSetLists = async () => {
      setIsLoadingLibrary(true);

      try {
        const response = await fetch("/api/setlists", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Unable to load saved set lists.");
        }

        const data = (await response.json().catch(() => ({}))) as { setLists?: SetListRecord[] };
        if (!isMounted) {
          return;
        }

        const records = Array.isArray(data.setLists) ? sortRecords(data.setLists) : [];
        setLibrarySetLists(records);
      } catch (error) {
        if (isMounted) {
          const message = error instanceof Error ? error.message : "Unable to load saved set lists.";
          setSnackbar({ open: true, message, severity: "error" });
        }
      } finally {
        if (isMounted) {
          setIsLoadingLibrary(false);
        }
      }
    };

    fetchSetLists();

    return () => {
      isMounted = false;
    };
  }, [sortRecords]);

  // Persist the selected saved set list ID to localStorage whenever it changes
  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined") return;
    
    if (selectedSetListId) {
      try {
        window.localStorage.setItem(LOCAL_SELECTED_KEY, selectedSetListId);
      } catch {}
    }
    // Note: We don't remove from localStorage here when selectedSetListId is null
    // because that would clear it during initial load. Explicit clearing happens
    // in resetSetList() and handleDeleteSetList().
  }, [selectedSetListId]);

  // On load (after library is fetched), auto-apply the last chosen saved set list if available
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isLoadingLibrary) return;
    if (selectedSetListId || setList.length > 0 || baseline.id) return;

    try {
      const lastId = window.localStorage.getItem(LOCAL_SELECTED_KEY);
      if (!lastId) return;
      const record = librarySetLists.find((entry) => entry.id === lastId);
      if (record) {
        applySetListRecord(record);
      } else {
        window.localStorage.removeItem(LOCAL_SELECTED_KEY);
      }
    } catch {
      // Ignore localStorage errors (e.g., privacy mode)
    }
  }, [applySetListRecord, baseline.id, isLoadingLibrary, librarySetLists, selectedSetListId, setList.length]);

  const handleAdd = (song: SongSummary) => {
    setSetList((prev) => [...prev, song]);
  };

  const handleRemove = (slug: string) => {
    setSetList((prev) => prev.filter((song) => song.slug !== slug));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    setSetList((prev) => {
      const next = [...prev];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) {
        return prev;
      }
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      return next;
    });
  };

  const resetSetList = () => {
    setSetList([]);
    setSetName("Untitled Set");
    setSelectedSetListId(null);
    setBaseline({ id: null, name: "Untitled Set", songSlugs: [] });
    setIsDirty(false);
    // Clear remembered selection when starting fresh
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(LOCAL_SELECTED_KEY);
      } catch {}
    }
  };

  const handleCopy = async () => {
    if (setList.length === 0) {
      setSnackbar({ open: true, message: "Add songs before copying the set list.", severity: "error" });
      return;
    }

    const resolvedName = setName.trim() || "Untitled Set";
    const header = `${resolvedName}\n${"=".repeat(resolvedName.length || 4)}\n`;
    const body = setList.map((song, index) => `${index + 1}. ${song.title} — ${song.artist}`).join("\n");
    const payload = `${header}${body}`.trim();

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(payload);
        setSnackbar({ open: true, message: "Set list copied to clipboard!", severity: "success" });
      } else {
        setSnackbar({ open: true, message: "Clipboard unavailable in this environment.", severity: "error" });
      }
    } catch (error) {
      console.error("Failed to copy set list", error);
      setSnackbar({ open: true, message: "Could not copy set list.", severity: "error" });
    }
  };

  const handleSavedSelection = (event: SelectChangeEvent<string>) => {
    const value = event.target.value;

    if (!value) {
      resetSetList();
      setSnackbar({ open: true, message: "Started a new set list.", severity: "info" });
      return;
    }

    const record = librarySetLists.find((entry) => entry.id === value);
    if (!record) {
      setSnackbar({ open: true, message: "Selected set list could not be found.", severity: "error" });
      return;
    }

    applySetListRecord(record);
  };

  const handleSaveToLibrary = async () => {
    if (setList.length === 0) {
      setSnackbar({ open: true, message: "Add songs before saving to the library.", severity: "error" });
      return;
    }

    setIsSaving(true);
    const payload = {
      name: setName,
      songSlugs: setList.map((song) => song.slug),
    };

    try {
      const isUpdate = Boolean(selectedSetListId);
      const endpoint = isUpdate ? `/api/setlists/${selectedSetListId}` : "/api/setlists";
      const method = isUpdate ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as Partial<SetListRecord> & { error?: string };

      if (!response.ok || !data || !data.id) {
        throw new Error(data.error ?? "Unable to save set list.");
      }

      const record: SetListRecord = {
        id: data.id,
        name: data.name ?? (setName.trim() || "Untitled Set"),
        songSlugs: Array.isArray(data.songSlugs) ? data.songSlugs : payload.songSlugs,
        updatedAt: data.updatedAt ?? new Date().toISOString(),
      };

      setLibrarySetLists((prev) => {
        const filtered = prev.filter((entry) => entry.id !== record.id);
        return sortRecords([...filtered, record]);
      });

      setSelectedSetListId(record.id);
      setBaseline({ id: record.id, name: record.name, songSlugs: record.songSlugs });
      setSetName(record.name);
      setIsDirty(false);
      // Persist the selection to localStorage explicitly after save
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(LOCAL_SELECTED_KEY, record.id);
        } catch {}
      }

      setSnackbar({ open: true, message: isUpdate ? "Set list updated." : "Set list saved to library.", severity: "success" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save set list.";
      setSnackbar({ open: true, message, severity: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSetList = async () => {
    if (!selectedSetListId) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(`/api/setlists/${selectedSetListId}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to delete set list.");
      }

      setLibrarySetLists((prev) => prev.filter((entry) => entry.id !== selectedSetListId));
      resetSetList();
      setSnackbar({ open: true, message: "Set list deleted from library.", severity: "success" });
      // Ensure any stale reference is cleared
      if (typeof window !== "undefined") {
        try {
          if (window.localStorage.getItem(LOCAL_SELECTED_KEY) === selectedSetListId) {
            window.localStorage.removeItem(LOCAL_SELECTED_KEY);
          }
        } catch {}
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete set list.";
      setSnackbar({ open: true, message, severity: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const normalizedName = (setName || "").trim() || "Untitled Set";
    const baselineName = baseline.name.trim() || "Untitled Set";
    const currentSlugs = setList.map((song) => song.slug);
    const baselineSlugs = baseline.songSlugs;
    const isSameOrder = currentSlugs.length === baselineSlugs.length && currentSlugs.every((slug, index) => slug === baselineSlugs[index]);
    const hasChanges = normalizedName !== baselineName || !isSameOrder;
    setIsDirty(hasChanges);
  }, [baseline, setList, setName]);

  return (
    <Stack spacing={3}>
      <Stack direction="column" spacing={3} alignItems="stretch">
        <Card sx={listCardStyles}>
          <CardContent>
            <Typography variant="h5" component="h3" gutterBottom sx={{ letterSpacing: "0.14em" }}>
              Library
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Sorted alphabetically from the songs folder.
            </Typography>
            <Divider sx={{ mb: 2, opacity: 0.3 }} />
            <List dense disablePadding>
              {availableSongs.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  All songs are currently in your set list.
                </Typography>
              )}
              {availableSongs.map((song) => (
                <ListItem key={song.slug} sx={{ px: 0 }}>
                  <ListItemText
                    primary={song.title}
                    secondary={song.artist}
                    primaryTypographyProps={{ sx: { letterSpacing: "0.06em", fontSize: "1rem" } }}
                    secondaryTypographyProps={{ sx: { letterSpacing: "0.04em" } }}
                  />
                  <ListItemSecondaryAction>
                    <IconButton edge="end" aria-label={`Add ${song.title}`} onClick={() => handleAdd(song)}>
                      <AddCircleTwoToneIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
        <Card sx={listCardStyles}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h5" component="h3" sx={{ letterSpacing: "0.14em" }}>
                Set List
              </Typography>
              <Button variant="outlined" size="small" onClick={resetSetList} sx={{ letterSpacing: "0.1em" }}>
                Start new
              </Button>
            </Stack>
            <Stack spacing={1.5} sx={{ mb: 2 }}>
              <Stack direction={{ xs: "column", lg: "row" }} spacing={1.5}>
                <TextField
                  label="Set name"
                  fullWidth
                  value={setName}
                  onChange={(event) => setSetName(event.target.value)}
                  sx={{
                    "& label": { letterSpacing: "0.08em" },
                    "& .MuiInputBase-input": { letterSpacing: "0.08em", textTransform: "uppercase" },
                  }}
                />
                <FormControl fullWidth>
                  <InputLabel id="saved-setlist-label">Saved set lists</InputLabel>
                  <Select
                    labelId="saved-setlist-label"
                    value={selectedSetListId ?? ""}
                    label="Saved set lists"
                    onChange={handleSavedSelection}
                    displayEmpty
                    renderValue={(value) => {
                      if (!value) {
                        return "New set list";
                      }
                      const record = librarySetLists.find((entry) => entry.id === value);
                      return record ? record.name : value;
                    }}
                    disabled={isLoadingLibrary && librarySetLists.length === 0}
                  >
                    <MenuItem value="">
                      <Typography variant="body2" color="text.secondary">
                        New set list
                      </Typography>
                    </MenuItem>
                    {isLoadingLibrary && librarySetLists.length === 0 && (
                      <MenuItem value="__loading__" disabled>
                        <Typography variant="body2" color="text.secondary">
                          Loading saved set lists…
                        </Typography>
                      </MenuItem>
                    )}
                    {!isLoadingLibrary && librarySetLists.length === 0 && (
                      <MenuItem value="__empty__" disabled>
                        <Typography variant="body2" color="text.secondary">
                          No saved set lists yet
                        </Typography>
                      </MenuItem>
                    )}
                    {librarySetLists.map((record) => (
                      <MenuItem key={record.id} value={record.id} sx={{ py: 1 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: "100%" }}>
                          <Typography variant="body2" sx={{ letterSpacing: "0.08em" }}>
                            {record.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(record.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                          </Typography>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "flex-start", sm: "center" }} sx={{ minHeight: 32 }}>
                {isDirty && <Chip label="Unsaved changes" color="warning" variant="outlined" size="small" sx={{ letterSpacing: "0.08em" }} />}
                {selectedRecord && (
                  <Typography variant="caption" color="text.secondary">
                    Last saved {new Date(selectedRecord.updatedAt).toLocaleString()}
                  </Typography>
                )}
                {!isDirty && !selectedRecord && !isLoadingLibrary && (
                  <Typography variant="caption" color="text.secondary">
                    Choose a saved set list or start fresh.
                  </Typography>
                )}
                {isLoadingLibrary && <Chip label="Loading saved lists…" color="default" variant="outlined" size="small" />}
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <Button variant="contained" disabled={setList.length === 0} onClick={handleCopy} sx={{ letterSpacing: "0.12em" }}>
                  Copy order
                </Button>
                <Button variant="outlined" disabled={setList.length === 0 || isSaving || !isDirty} onClick={handleSaveToLibrary} sx={{ letterSpacing: "0.12em" }}>
                  {selectedSetListId ? "Update saved set" : "Save to library"}
                </Button>
                {selectedSetListId && (
                  <Button variant="text" color="error" onClick={handleDeleteSetList} disabled={isSaving} sx={{ letterSpacing: "0.12em" }}>
                    Delete saved set
                  </Button>
                )}
              </Stack>
            </Stack>
            <Divider sx={{ mb: 2, opacity: 0.3 }} />
            <List dense disablePadding>
              {setList.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  Choose songs from the library to start building your set.
                </Typography>
              )}
              {setList.map((song, index) => (
                <ListItem key={song.slug} sx={{ px: 0 }}>
                  <ListItemText
                    primary={`${index + 1}. ${song.title}`}
                    secondary={song.artist}
                    primaryTypographyProps={{ sx: { letterSpacing: "0.08em", fontSize: "1.05rem" } }}
                    secondaryTypographyProps={{ sx: { letterSpacing: "0.04em" } }}
                  />
                  <ListItemSecondaryAction>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Button
                        component={Link}
                        href={(() => {
                          if (selectedSetListId) {
                            return `/songs/${song.slug}?setlist=${selectedSetListId}`;
                          }
                          const order = setList.map((s) => s.slug).join(",");
                          return order ? `/songs/${song.slug}?order=${encodeURIComponent(order)}` : `/songs/${song.slug}`;
                        })()}
                        variant="outlined"
                        size="small"
                        sx={{ letterSpacing: "0.1em", textTransform: "uppercase" }}
                      >
                        View guide
                      </Button>
                      <IconButton edge="end" aria-label="Move up" onClick={() => handleMove(index, -1)} disabled={index === 0} size="small">
                        <ArrowUpwardTwoToneIcon fontSize="small" />
                      </IconButton>
                      <IconButton edge="end" aria-label="Move down" onClick={() => handleMove(index, 1)} disabled={index === setList.length - 1} size="small">
                        <ArrowDownwardTwoToneIcon fontSize="small" />
                      </IconButton>
                      <IconButton edge="end" aria-label="Remove" onClick={() => handleRemove(song.slug)}>
                        <DeleteForeverTwoToneIcon />
                      </IconButton>
                    </Stack>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
            {setList.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Pro tip: Export this order to your charts or share with the band before the show.
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Stack>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
