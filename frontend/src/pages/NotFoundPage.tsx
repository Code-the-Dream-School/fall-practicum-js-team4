import { Link } from 'react-router';
import { PATHS } from '../app/paths';
import { buttonStyles, colors, textStyles } from '../styles/theme';

export function NotFoundPage() {
  return (
    <section
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        textAlign: 'center',
      }}
    >
      <h1
        style={{
          margin: 0,
          fontSize: 80,
          fontWeight: 800,
          lineHeight: 1,
          color: colors.lost,
        }}
      >
        404
      </h1>
      <h2 style={textStyles.pageTitle}>Page Not Found</h2>
      <p style={textStyles.pageSubtitle}>
        This page ran away like a lost pup 🐕
      </p>
      <Link to={PATHS.home} style={buttonStyles.lost}>
        Back to home
      </Link>
    </section>
  );
}
