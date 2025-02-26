import { Stack, Typography } from "@mui/material";

const formatString = (str) => {
  // Replace underscores with spaces
  let formattedStr = str.replace(/[_-]/g, " ");

  // Capitalize first letter of each word
  formattedStr = formattedStr.replace(/\b\w/g, (c) => c.toUpperCase());
  return formattedStr;
};

export const detailItem = (data) => {
  if (data && typeof data === "object") {
    return Object.entries(data).map(([key, value], index) => {
      if (
        value &&
        ![
          "FactFinder GEOID",
          "GEOID",
          "STATUS",
          "role",
          "nct_id",
          "facility_id",
        ].includes(key)
      ) {
        return (
          <Stack
            key={index}
            direction="row"
            justifyContent="space-between"
            flexWrap="wrap"
          >
            <Typography variant="body1" style={{ fontWeight: 500 }}>
              {formatString(key)}:
            </Typography>
            <Typography variant="body1">{value}</Typography>
          </Stack>
        );
      }
    });
  }
  return null;
};
