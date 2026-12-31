const { calculatePanelPrice } = require('../utils/panelPricing');

const rates = { upTo20: 30, from21To30: 25, above30: 22 };

describe('Tiered solar panel pricing', () => {
  it.each([
    [20, 30, 600],
    [21, 25, 525],
    [40, 25, 1000],
    [41, 22, 902],
  ])('uses the correct rate for %i panels', (panelCount, pricePerPanel, calculatedPrice) => {
    expect(calculatePanelPrice(panelCount, rates)).toEqual({ pricePerPanel, calculatedPrice });
  });

  it('rounds calculated totals to cents', () => {
    expect(calculatePanelPrice(3, { upTo20: 0.1, from21To30: 0.2, above30: 0.3 }))
      .toEqual({ pricePerPanel: 0.1, calculatedPrice: 0.3 });
  });
});
