const calculatePanelPrice = (panelCount, rates) => {
  const pricePerPanel = panelCount <= 20
    ? rates.upTo20
    : panelCount <= 30
      ? rates.from21To30
      : rates.above30;

  return {
    pricePerPanel,
    calculatedPrice: Math.round(panelCount * pricePerPanel * 100) / 100,
  };
};

module.exports = { calculatePanelPrice };
