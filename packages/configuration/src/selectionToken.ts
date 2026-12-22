import { type OptionDefinition } from "./catalog";

interface ParsedSelectionToken {
  id: string
  quantity: number
}

const SELECTION_TOKEN_SEPARATOR = ":";

const parseSelectionToken = (token: string): ParsedSelectionToken => {
  const separatorIndex = token.indexOf(SELECTION_TOKEN_SEPARATOR);

  if (separatorIndex === -1) {
    return {
      id: token,
      quantity: 1,
    };
  }

  const id = token.slice(0, separatorIndex);
  const rawQuantity = token.slice(separatorIndex + 1);
  const parsedQuantity = Number.parseInt(rawQuantity, 10);

  return {
    id,
    quantity: Number.isSafeInteger(parsedQuantity) && parsedQuantity > 1 ?
      parsedQuantity :
      1,
  };
};

const formatSelectionToken = (
  id: string,
  quantity: number,
): string => (
  quantity > 1 ?
    `${id}${SELECTION_TOKEN_SEPARATOR}${quantity}` :
    id
);

const getAllowedSelectionTokens = (
  option: OptionDefinition,
): string[] => {
  const maxQuantity = option.maxQuantity ?? 1;
  const tokens = [option.id];

  for (let quantity = 2; quantity <= maxQuantity; quantity++) {
    tokens.push(formatSelectionToken(option.id, quantity));
  }

  return tokens;
};

export {
  formatSelectionToken,
  getAllowedSelectionTokens,
  type ParsedSelectionToken,
  parseSelectionToken,
};
