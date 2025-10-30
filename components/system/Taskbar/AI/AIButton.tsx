/* eslint-disable unicorn/no-null */
/* eslint-disable react/jsx-filename-extension */
import { memo, type FC } from "react";

type AIButtonProps = {
  aiVisible: boolean;
  toggleAI: () => void;
};

const AIButton: FC<AIButtonProps> = () => null;

export default memo(AIButton);
