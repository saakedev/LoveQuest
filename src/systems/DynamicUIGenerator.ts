// DYNAMIC UI GENERATOR - Personality-Driven Interface Creation
// Generates CSS, components, and layouts based on personality vector

import { personalityEngine } from './PersonalityVectorEngine';
import { katPersonalityProfile } from '../data/katPersonalityProfile';

export interface UITheme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textSecondary: string;
    success: string;
    warning: string;
    error: string;
  };
  fonts: {
    heading: string;
    body: string;
    accent: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    full: string;
  };
  animations: {
    speed: string;
    easing: string;
    intensity: 'subtle' | 'moderate' | 'high';
  };
  components: {
    button: ComponentStyle;
    card: ComponentStyle;
    input: ComponentStyle;
    modal: ComponentStyle;
  };
}

export interface ComponentStyle {
  base: string;
  variants: Record<string, string>;
  animations: Record<string, string>;
}

export class DynamicUIGenerator {
  private theme: UITheme;
  
  constructor() {
    this.theme = this.generateTheme();
  }
  
  private generateTheme(): UITheme {
    const uiConfig = personalityEngine.exportUIConfig();
    const vector = personalityEngine.exportVector();
    
    return {
      colors: {
        ...uiConfig.colors,
        text: '#2D3748',
        textSecondary: '#718096',
        success: '#48BB78',
        warning: '#ED8936',
        error: '#F56565'
      },
      fonts: uiConfig.fonts,
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem'
      },
      borderRadius: {
        sm: vector.playfulness > 70 ? '0.5rem' : '0.25rem',
        md: vector.playfulness > 70 ? '1rem' : '0.5rem',
        lg: vector.playfulness > 70 ? '1.5rem' : '0.75rem',
        full: '9999px'
      },
      animations: uiConfig.animations,
      components: this.generateComponentStyles(uiConfig, vector)
    };
  }
  
  private generateComponentStyles(uiConfig: any, vector: any): UITheme['components'] {
    const playfulness = vector.playfulness;
    const anxiety = vector.anxietyLevel;
    const aesthetic = vector.visualAesthetic;
    
    return {
      button: {
        base: `
          font-family: ${uiConfig.fonts.body};
          font-weight: 600;
          border-radius: ${playfulness > 70 ? '1rem' : '0.5rem'};
          transition: all ${uiConfig.animations.speed} ${uiConfig.animations.easing};
          cursor: pointer;
          border: none;
          outline: none;
          position: relative;
          overflow: hidden;
        `,
        variants: {
          primary: `
            background: linear-gradient(135deg, ${uiConfig.colors.primary}, ${uiConfig.colors.accent});
            color: white;
            padding: 0.75rem 1.5rem;
            box-shadow: 0 4px 15px rgba(248, 187, 217, 0.4);
          `,
          secondary: `
            background: ${uiConfig.colors.secondary};
            color: ${uiConfig.colors.primary};
            border: 2px solid ${uiConfig.colors.primary};
            padding: 0.75rem 1.5rem;
          `,
          ghost: `
            background: transparent;
            color: ${uiConfig.colors.primary};
            padding: 0.5rem 1rem;
          `
        },
        animations: {
          hover: playfulness > 80 ? `
            transform: translateY(-2px) scale(1.02);
            box-shadow: 0 8px 25px rgba(248, 187, 217, 0.6);
          ` : `
            transform: translateY(-1px);
            box-shadow: 0 6px 20px rgba(248, 187, 217, 0.5);
          `,
          active: `
            transform: translateY(0) scale(0.98);
          `,
          focus: anxiety > 80 ? `
            box-shadow: 0 0 0 3px rgba(248, 187, 217, 0.5);
          ` : `
            box-shadow: 0 0 0 2px rgba(248, 187, 217, 0.3);
          `
        }
      },
      
      card: {
        base: `
          background: ${uiConfig.colors.background};
          border-radius: ${aesthetic > 80 ? '1.5rem' : '1rem'};
          padding: 1.5rem;
          box-shadow: ${aesthetic > 80 ? '0 10px 40px rgba(0,0,0,0.1)' : '0 4px 20px rgba(0,0,0,0.08)'};
          border: 1px solid rgba(248, 187, 217, 0.2);
          transition: all ${uiConfig.animations.speed} ${uiConfig.animations.easing};
        `,
        variants: {
          elevated: `
            box-shadow: 0 20px 60px rgba(0,0,0,0.15);
            transform: translateY(-2px);
          `,
          interactive: `
            cursor: pointer;
          `,
          cozy: `
            background: linear-gradient(135deg, ${uiConfig.colors.background}, rgba(248, 187, 217, 0.05));
            border: 2px solid rgba(248, 187, 217, 0.3);
          `
        },
        animations: {
          hover: `
            transform: translateY(-4px);
            box-shadow: 0 15px 50px rgba(0,0,0,0.12);
          `,
          focus: `
            outline: 2px solid ${uiConfig.colors.primary};
            outline-offset: 2px;
          `
        }
      },
      
      input: {
        base: `
          font-family: ${uiConfig.fonts.body};
          background: ${uiConfig.colors.background};
          border: 2px solid rgba(248, 187, 217, 0.3);
          border-radius: ${playfulness > 70 ? '1rem' : '0.5rem'};
          padding: 0.75rem 1rem;
          transition: all ${uiConfig.animations.speed} ${uiConfig.animations.easing};
          width: 100%;
        `,
        variants: {
          default: `
            color: #2D3748;
          `,
          error: `
            border-color: #F56565;
            box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.1);
          `,
          success: `
            border-color: #48BB78;
            box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.1);
          `
        },
        animations: {
          focus: `
            border-color: ${uiConfig.colors.primary};
            box-shadow: 0 0 0 3px rgba(248, 187, 217, 0.2);
            outline: none;
          `,
          hover: `
            border-color: rgba(248, 187, 217, 0.5);
          `
        }
      },
      
      modal: {
        base: `
          background: ${uiConfig.colors.background};
          border-radius: ${aesthetic > 80 ? '2rem' : '1.5rem'};
          padding: 2rem;
          box-shadow: 0 25px 80px rgba(0,0,0,0.2);
          border: 1px solid rgba(248, 187, 217, 0.3);
          max-width: 90vw;
          max-height: 90vh;
          overflow-y: auto;
        `,
        variants: {
          small: `
            width: 400px;
          `,
          medium: `
            width: 600px;
          `,
          large: `
            width: 800px;
          `,
          cozy: `
            background: linear-gradient(135deg, ${uiConfig.colors.background}, rgba(248, 187, 217, 0.05));
            border: 2px solid rgba(248, 187, 217, 0.4);
          `
        },
        animations: {
          enter: uiConfig.animations.intensity === 'high' ? `
            animation: modalEnterBounce 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          ` : `
            animation: modalEnterSmooth 0.3s ease-out;
          `,
          exit: `
            animation: modalExit 0.2s ease-in;
          `
        }
      }
    };
  }
  
  // Generate CSS custom properties
  generateCSSVariables(): string {
    const theme = this.theme;
    
    return `
      :root {
        /* Colors */
        --color-primary: ${theme.colors.primary};
        --color-secondary: ${theme.colors.secondary};
        --color-accent: ${theme.colors.accent};
        --color-background: ${theme.colors.background};
        --color-text: ${theme.colors.text};
        --color-text-secondary: ${theme.colors.textSecondary};
        --color-success: ${theme.colors.success};
        --color-warning: ${theme.colors.warning};
        --color-error: ${theme.colors.error};
        
        /* Fonts */
        --font-heading: '${theme.fonts.heading}', serif;
        --font-body: '${theme.fonts.body}', sans-serif;
        --font-accent: '${theme.fonts.accent}', cursive;
        
        /* Spacing */
        --spacing-xs: ${theme.spacing.xs};
        --spacing-sm: ${theme.spacing.sm};
        --spacing-md: ${theme.spacing.md};
        --spacing-lg: ${theme.spacing.lg};
        --spacing-xl: ${theme.spacing.xl};
        
        /* Border Radius */
        --radius-sm: ${theme.borderRadius.sm};
        --radius-md: ${theme.borderRadius.md};
        --radius-lg: ${theme.borderRadius.lg};
        --radius-full: ${theme.borderRadius.full};
        
        /* Animations */
        --animation-speed: ${theme.animations.speed};
        --animation-easing: ${theme.animations.easing};
      }
      
      /* Keyframes */
      @keyframes modalEnterBounce {
        0% { transform: scale(0.3) translateY(-50px); opacity: 0; }
        50% { transform: scale(1.05) translateY(-10px); }
        70% { transform: scale(0.95) translateY(0); }
        100% { transform: scale(1) translateY(0); opacity: 1; }
      }
      
      @keyframes modalEnterSmooth {
        0% { transform: scale(0.9) translateY(-20px); opacity: 0; }
        100% { transform: scale(1) translateY(0); opacity: 1; }
      }
      
      @keyframes modalExit {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(0.9); opacity: 0; }
      }
      
      @keyframes gentlePulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.02); }
      }
      
      @keyframes playfulBounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
      }
    `;
  }
  
  // Generate component CSS classes
  generateComponentCSS(): string {
    const { components } = this.theme;
    
    return `
      /* Button Styles */
      .btn-base {
        ${components.button.base}
      }
      
      .btn-primary {
        ${components.button.variants.primary}
      }
      
      .btn-secondary {
        ${components.button.variants.secondary}
      }
      
      .btn-ghost {
        ${components.button.variants.ghost}
      }
      
      .btn-base:hover {
        ${components.button.animations.hover}
      }
      
      .btn-base:active {
        ${components.button.animations.active}
      }
      
      .btn-base:focus {
        ${components.button.animations.focus}
      }
      
      /* Card Styles */
      .card-base {
        ${components.card.base}
      }
      
      .card-elevated {
        ${components.card.variants.elevated}
      }
      
      .card-interactive {
        ${components.card.variants.interactive}
      }
      
      .card-cozy {
        ${components.card.variants.cozy}
      }
      
      .card-interactive:hover {
        ${components.card.animations.hover}
      }
      
      .card-base:focus-within {
        ${components.card.animations.focus}
      }
      
      /* Input Styles */
      .input-base {
        ${components.input.base}
      }
      
      .input-error {
        ${components.input.variants.error}
      }
      
      .input-success {
        ${components.input.variants.success}
      }
      
      .input-base:focus {
        ${components.input.animations.focus}
      }
      
      .input-base:hover {
        ${components.input.animations.hover}
      }
      
      /* Modal Styles */
      .modal-base {
        ${components.modal.base}
      }
      
      .modal-small {
        ${components.modal.variants.small}
      }
      
      .modal-medium {
        ${components.modal.variants.medium}
      }
      
      .modal-large {
        ${components.modal.variants.large}
      }
      
      .modal-cozy {
        ${components.modal.variants.cozy}
      }
      
      .modal-enter {
        ${components.modal.animations.enter}
      }
      
      .modal-exit {
        ${components.modal.animations.exit}
      }
    `;
  }
  
  // Generate personality-specific utility classes
  generatePersonalityUtilities(): string {
    const vector = personalityEngine.exportVector();
    
    return `
      /* Personality-driven utilities */
      .personality-text-primary {
        color: var(--color-primary);
        font-family: var(--font-body);
      }
      
      .personality-text-accent {
        color: var(--color-accent);
        font-family: var(--font-accent);
        font-weight: 400;
      }
      
      .personality-gradient-bg {
        background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
      }
      
      .personality-soft-shadow {
        box-shadow: 0 4px 20px rgba(248, 187, 217, 0.3);
      }
      
      .personality-glow {
        box-shadow: 0 0 20px rgba(248, 187, 217, 0.4);
      }
      
      ${vector.playfulness > 80 ? `
      .personality-playful-hover:hover {
        animation: playfulBounce 0.6s ease-in-out;
      }
      ` : ''}
      
      ${vector.anxietyLevel > 80 ? `
      .personality-calm-focus:focus {
        animation: gentlePulse 2s ease-in-out infinite;
      }
      ` : ''}
      
      .personality-nickname {
        font-family: var(--font-accent);
        color: var(--color-accent);
        font-size: 1.1em;
        font-weight: 500;
      }
      
      .personality-comfort-mode {
        background: linear-gradient(135deg, var(--color-background), rgba(248, 187, 217, 0.1));
        border: 2px solid rgba(248, 187, 217, 0.4);
        border-radius: var(--radius-lg);
        padding: var(--spacing-lg);
      }
    `;
  }
  
  // Export complete CSS
  exportCSS(): string {
    return [
      this.generateCSSVariables(),
      this.generateComponentCSS(),
      this.generatePersonalityUtilities()
    ].join('\n\n');
  }
  
  // Export theme object for React components
  exportTheme(): UITheme {
    return this.theme;
  }
  
  // Generate React component props
  generateComponentProps(componentType: keyof UITheme['components'], variant: string = 'default'): any {
    const component = this.theme.components[componentType];
    
    return {
      className: `${componentType}-base ${variant !== 'default' ? `${componentType}-${variant}` : ''}`,
      style: {
        // Additional inline styles if needed
      }
    };
  }
}

// Singleton instance
export const uiGenerator = new DynamicUIGenerator();