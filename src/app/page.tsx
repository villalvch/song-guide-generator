import { Box, Stack, Typography } from "@mui/material";
import SetListCreator from "@/components/SetListCreator";
import { getSongSummaries } from "@/lib/songLibrary";

export default async function Home() {
  const songs = await getSongSummaries();

  return (
    <Box
      sx={{
        maxWidth: { xs: "100%", lg: 1200 },
        mx: "auto",
        px: { xs: 2, sm: 4, lg: 6 },
        py: { xs: 4, md: 6 },
      }}
    >
      <Stack spacing={5}>
        <Stack spacing={1}>
          <Typography variant="overline" sx={{ letterSpacing: "0.32em", color: "text.secondary" }}>
            VillApps
          </Typography>
          <Typography variant="h1" sx={{ letterSpacing: "0.24em", textTransform: "uppercase" }}>
            Tabula
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 640 }}>
            Craft, plan, and perform with confidence. Build your set lists from the song library and jump straight into detailed arrangement guides when it&apos;s time to
            rehearse.
          </Typography>
        </Stack>

        <Stack spacing={4}>
          <Box>
            <Typography variant="h3" sx={{ letterSpacing: "0.2em", textTransform: "uppercase" }} gutterBottom>
              Set List Creator
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Browse the sorted catalog pulled from <code>src/songs</code>, add titles to your show flow, and tweak the running order before the gig.
            </Typography>
            <SetListCreator songs={songs} />
          </Box>
        </Stack>
      </Stack>
    </Box>
  );
}
