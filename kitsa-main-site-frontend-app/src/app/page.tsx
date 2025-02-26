"use client";

import { useState } from "react";
import { Drawer, Box, Stack, Typography, Divider } from "@mui/material";

import Mapbox from "./map";
import { detailItem } from "./func";

export default function Home() {
  const [open, setOpen] = useState(false);
  const [layerName, setLayerName] = useState();
  const [layerData, setLayerData] = useState();

  const toggleDrawer =
    (newOpen: boolean | ((prevState: boolean) => boolean)) => () => {
      setOpen(newOpen);
    };

  return (
    <Box>
      <Mapbox
        setLayerName={setLayerName}
        setLayerData={setLayerData}
        setDrawerOpen={setOpen}
      />
      <Drawer anchor={"right"} open={open} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 400, p: 4 }} role="presentation">
          <Stack spacing={1}>
            <Typography variant="h5">{layerName}</Typography>
            <Divider />
            <Stack sx={{ mt: 1 }}>{detailItem(layerData)}</Stack>
          </Stack>
        </Box>
      </Drawer>
      <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center"></footer>
    </Box>
  );
}
