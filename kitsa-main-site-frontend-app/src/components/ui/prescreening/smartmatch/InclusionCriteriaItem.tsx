import React from "react";

export default function InclusionCriteriaItem({
  index,
  criteria,
  onChange,
  onRemove,
}: {
  index: number;
  criteria: string;
  onChange: (index: number, value: string) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <MainCard
      key={item?.criteria_display_id}
      className="p-[20px] my-1"
      border={true}
    >
      <div className="flex font-normal text-sm">
        <div className="w-[4.17%] flex items-center">
          <button onClick={() => handleExpandRow(item?.criteria_id)}>
            {expandedRows[item?.criteria_id] ? (
              <DownOutlined className="text-xs" />
            ) : (
              <RightOutlined className="text-xs" />
            )}
          </button>
        </div>

        <div className="w-[8.33%] pt-1 flex items-center">
          <Chip
            label={getWeight(item?.criteria_weight)?.label}
            className="text-xs"
            style={{
              backgroundColor: getWeight(item?.criteria_weight)
                ?.backgroundColor,
              color: getWeight(item?.criteria_weight)?.color,
              borderRadius: getWeight(item?.criteria_weight)?.borderRadius,
            }}
          />
        </div>

        <div className="w-[33.33%] pt-1">
          <div>
            <p
              className={`${
                expandedRows[item?.criteria_id] ? "" : "line-clamp-3"
              } pr-2`}
            >
              {item?.criteria_display_id}.{item?.criteria_text}
            </p>
            {expandedRows[item?.criteria_id] && (
              <div className="relative mt-4 pr-4">
                <button
                  className="absolute right-3 top-[-10px] z-10"
                  onClick={() => {
                    setEditableNotes({
                      ...editableNotes,
                      [`inclusion-${item?.criteria_id}`]: true,
                    });
                  }}
                >
                  <EditOutlined />
                </button>
                <TextField
                  fullWidth
                  multiple
                  placeholder="Notes"
                  rows={2}
                  value={notes[`inclusion-${item?.criteria_id}`] || ""}
                  onChange={(e) =>
                    handleChangeNotes(
                      `inclusion-${item?.criteria_id}`,
                      e.target.value
                    )
                  }
                  className={
                    editableNotes[`inclusion-${item?.criteria_id}`]
                      ? "bg-white"
                      : "bg-transparent"
                  }
                />
              </div>
            )}
          </div>
        </div>

        <div className="w-[37.5%] pt-1">
          <div>
            <p
              className={`${
                expandedRows[item?.criteria_id] ? "" : "line-clamp-3"
              } pr-2`}
            >
              {Array.isArray(item?.match_detail)
                ? item.match_detail.map((line: string, idx: number) => (
                    <React.Fragment key={idx}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))
                : item?.match_detail}
            </p>
            <div className="flex justify-between items-center mt-1">
              <div className="flex">
                <div className="flex">
                  <button
                    onClick={() =>
                      handleChangeRating(`inclusion-${item?.criteria_id}`, 1)
                    }
                    className={`px-2 py-1 ${
                      ratings[`inclusion-${item?.criteria_id}`] === 1
                        ? "bg-green-100"
                        : ""
                    }`}
                  >
                    <Image
                      src={"/images/Portal/Icons/thumbs-up.png"}
                      alt="thumb-up"
                      width={16}
                      height={16}
                    />
                  </button>
                  <button
                    onClick={() =>
                      handleChangeRating(`inclusion-${item?.criteria_id}`, -1)
                    }
                    className={`ml-2 px-2 py-1 ${
                      ratings[`inclusion-${item?.criteria_id}`] === -1
                        ? "bg-red-100"
                        : ""
                    }`}
                  >
                    <Image
                      src={"/images/Portal/Icons/thumbs-down.png"}
                      alt="thumb-down"
                      width={16}
                      height={16}
                      className="w-[16px] h-[16px]"
                    />
                  </button>
                  <button
                    onClick={() =>
                      handleOpenFeedbackModal(`inclusion-${item?.criteria_id}`)
                    }
                    className="ml-2 px-2 py-1"
                  >
                    <Image
                      src={"/images/Portal/Icons/feedback-icon.png"}
                      alt="feedback-icon"
                      width={16}
                      height={16}
                      className="w-[16px] h-[16px]"
                    />
                  </button>
                </div>
              </div>
              <button onClick={() => handleOpenQueryInfoModal(item)}>
                <InfoCircleOutlined />
              </button>
            </div>
          </div>
        </div>

        <div className="w-[16.67%] pt-1 flex justify-center items-center">
          <VerifiedDropdown
            initialValue={
              item?.verified && item?.verified !== "not-verified"
                ? item?.verified
                : item?.match
            }
            value={verifiedStatus[`inclusion-${item?.criteria_id}`]}
            onChange={(newValue: string) =>
              handleChangeVerifiedCheckbox(
                `inclusion-${item?.criteria_id}`,
                newValue
              )
            }
            evaluationOptions={evaluationOptions}
            isExclusion={false}
          />
        </div>
      </div>
    </MainCard>
  );
}
