import type { SiteIndexData } from '../types';
import { Icon } from './Icons';

interface FooterProps {
  indexData: SiteIndexData;
  repoUrl: string;
}

export function Footer({ indexData, repoUrl }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div>
          <a className="brand" href="./">
            <img src="./logo.svg" width="34" height="34" alt="" />
            <span>UI/UX Agent Skills</span>
          </a>
          <p>
            v{indexData.version} · Maintained by <a href={indexData.author.url}>{indexData.author.name}</a>
          </p>
        </div>
        <nav aria-label="Project resources">
          <a href="./skills-index.json">Skill index</a>
          <a href="./marketplace.json">Marketplace JSON</a>
          <a href={`${repoUrl}/blob/main/LICENSE`}>{indexData.license} license</a>
          <a href="#main">
            <span>Back to top</span>
            <Icon name="arrow" className="up" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
