/**
 * Doble del adapter React del widget de guardian: entrega `fake-captcha-<action>-<n>` al montar y
 * un token nuevo en cada `reset`. Se usa con
 * `vi.mock('@josepanz/guardian-captcha-widget/react', () => import('@/test/fake-captcha'))`.
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

export const fakeCaptcha = {
  resets: 0,
  /** `false`: el widget nunca entrega token (servidor caído, persona sin resolverlo). */
  issuesTokens: true,
  /** Últimas props recibidas y cantidad de montajes del widget. */
  props: undefined as FakeProps | undefined,
  mounts: 0,
};

interface FakeProps {
  action?: string;
  theme?: string;
  primary?: string;
  radius?: number;
  locale?: string;
  size?: string;
  providerSize?: string;
  onExpired?: () => void;
  onToken?: (token: string) => void;
}

export const GuardianCaptcha = forwardRef<{ reset: () => void }, FakeProps>(
  function FakeGuardianCaptcha(props, ref) {
    const [serial, setSerial] = useState(1);
    const onToken = useRef(props.onToken);
    onToken.current = props.onToken;

    fakeCaptcha.props = props;
    useEffect(() => {
      fakeCaptcha.mounts += 1;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        reset: () => {
          fakeCaptcha.resets += 1;
          setSerial((n) => n + 1);
        },
      }),
      [],
    );

    useEffect(() => {
      if (!fakeCaptcha.issuesTokens) return;
      onToken.current?.(`fake-captcha-${props.action}-${serial}`);
    }, [props.action, serial]);

    return (
      <div data-testid="fake-captcha">
        {props.action}|{props.theme}|{props.locale}
      </div>
    );
  },
);
