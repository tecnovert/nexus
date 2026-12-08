import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';

import {ScreenSizeContext} from '../../context/screenSize';
import ConsentScreen from './ConsentScreen';

jest.mock('../../services/basicswap/rates', () => ({refreshRates: jest.fn()}));
jest.mock('../../services/basicswap/consent', () => ({
  acceptTerms: jest.fn(() => Promise.resolve()),
}));
jest.mock('../../services/basicswap/legal', () => ({
  fetchLegalText: jest.fn((url: string) => Promise.resolve(`Text of ${url}`)),
}));
jest.mock('../../store/hooks', () => ({
  useAppSelector: (select: (state: any) => any) =>
    select({settings: {torEnabled: true}}),
}));

const screenSize = {width: 400, height: 800};

const renderScreen = (onAccepted: () => void) =>
  render(
    <ScreenSizeContext.Provider value={screenSize as any}>
      <ConsentScreen onAccepted={onAccepted} />
    </ScreenSizeContext.Provider>,
  );

describe('ConsentScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('opens each page, fetched through Tor when it is on, and comes back', async () => {
    const legal = jest.requireMock('../../services/basicswap/legal');
    const screen = renderScreen(jest.fn());
    for (const kind of ['terms', 'privacy', 'disclaimer']) {
      const url = `https://coreswaps.com/${kind}.md`;
      fireEvent.press(screen.getByTestId(`mbsx-consent-${kind}`));
      expect(
        (await screen.findByTestId(`mbsx-legal-text-${kind}`)).props.children,
      ).toBe(`Text of ${url}`);
      expect(legal.fetchLegalText).toHaveBeenLastCalledWith(url, true);
      fireEvent.press(screen.getByTestId('mbsx-legal-back'));
      expect(screen.getByTestId('mbsx-consent')).toBeTruthy();
    }
  });

  it('shows a failed fetch and fetches again on Try Again', async () => {
    const legal = jest.requireMock('../../services/basicswap/legal');
    legal.fetchLegalText.mockImplementationOnce(() =>
      Promise.reject(new Error('Tor is not ready')),
    );
    const screen = renderScreen(jest.fn());
    fireEvent.press(screen.getByTestId('mbsx-consent-disclaimer'));
    expect(
      (await screen.findByTestId('mbsx-legal-error-disclaimer')).props.children,
    ).toBe("Couldn't load the Disclaimer: Tor is not ready");
    fireEvent.press(screen.getByTestId('mbsx-legal-retry'));
    expect(
      (await screen.findByTestId('mbsx-legal-text-disclaimer')).props.children,
    ).toBe('Text of https://coreswaps.com/disclaimer.md');
  });

  it('accepts, and stays on a failed save', async () => {
    const consent = jest.requireMock('../../services/basicswap/consent');
    const onAccepted = jest.fn();
    const screen = renderScreen(onAccepted);
    consent.acceptTerms.mockImplementationOnce(() =>
      Promise.reject(new Error('disk full')),
    );
    fireEvent.press(screen.getByTestId('mbsx-consent-accept'));
    expect(
      (await screen.findByTestId('mbsx-consent-error')).props.children,
    ).toBe('disk full');
    expect(onAccepted).not.toHaveBeenCalled();

    fireEvent.press(screen.getByTestId('mbsx-consent-accept'));
    await waitFor(() => expect(onAccepted).toHaveBeenCalledTimes(1));
    expect(consent.acceptTerms).toHaveBeenCalledTimes(2);
  });
});
