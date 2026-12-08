import React, {useContext, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import {ScreenSizeContext} from '../../context/screenSize';
import {fetchLegalText} from '../../services/basicswap/legal';
import {useAppSelector} from '../../store/hooks';
import {colors, getMbsxStyles} from '../../theme/basicswap';

export type LegalKind = 'terms' | 'privacy' | 'disclaimer';

export const LEGAL_PAGES: Record<LegalKind, {title: string; url: string}> = {
  terms: {
    title: 'Terms and Conditions',
    url: 'https://coreswaps.com/terms.md',
  },
  privacy: {title: 'Privacy Policy', url: 'https://coreswaps.com/privacy.md'},
  disclaimer: {title: 'Disclaimer', url: 'https://coreswaps.com/disclaimer.md'},
};

type Props = {kind: LegalKind; onBack?: () => void};

const LegalPage: React.FC<Props> = ({kind, onBack}) => {
  const {height: SCREEN_HEIGHT} = useContext(ScreenSizeContext);
  const styles = getMbsxStyles(SCREEN_HEIGHT);
  const torEnabled = useAppSelector(state => state.settings.torEnabled);
  const page = LEGAL_PAGES[kind];
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setText(null);
    setError('');
    fetchLegalText(page.url, torEnabled).then(
      body => current && setText(body),
      (e: Error) => current && setError(e.message),
    );
    return () => {
      current = false;
    };
  }, [page.url, torEnabled, attempt]);

  return (
    <ScrollView
      style={onBack ? look.overlay : look.screen}
      contentContainerStyle={look.content}
      testID={`mbsx-legal-${kind}`}>
      {onBack ? <Text style={look.title}>{page.title}</Text> : null}
      {error ? (
        <>
          <Text testID={`mbsx-legal-error-${kind}`} style={styles.error}>
            {`Couldn't load the ${page.title}: ${error}`}
          </Text>
          <TouchableOpacity
            testID="mbsx-legal-retry"
            style={styles.buttonSecondary}
            onPress={() => setAttempt(n => n + 1)}>
            <Text style={styles.buttonSecondaryText}>Try Again</Text>
          </TouchableOpacity>
        </>
      ) : text === null ? (
        <ActivityIndicator
          testID={`mbsx-legal-loading-${kind}`}
          color={colors.text}
          style={look.loading}
        />
      ) : (
        <Text testID={`mbsx-legal-text-${kind}`} style={look.text}>
          {text}
        </Text>
      )}
      {onBack ? (
        <TouchableOpacity
          testID="mbsx-legal-back"
          style={styles.buttonSecondary}
          onPress={onBack}>
          <Text style={styles.buttonSecondaryText}>Back</Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
};

export const TermsOfService = () => <LegalPage kind="terms" />;
export const PrivacyPolicy = () => <LegalPage kind="privacy" />;
export const Disclaimer = () => <LegalPage kind="disclaimer" />;

const look = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.page,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  title: {
    marginBottom: 16,
    color: colors.text,
    fontFamily: 'Satoshi Variable',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  loading: {
    marginVertical: 24,
  },
  text: {
    marginBottom: 24,
    color: colors.text,
    fontFamily: 'Satoshi Variable',
    fontSize: 14,
  },
});

export default LegalPage;
