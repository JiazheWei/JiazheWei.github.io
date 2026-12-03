<section class="band band--pool band--pubs" id="publications">
{% include pool-fx.html %}

<div class="band__head">
  <h2>Publications</h2>
  <div class="seg" id="pubFilter" role="group" aria-label="Publications filter">
    <span class="seg__plate" aria-hidden="true"></span>
    <button class="seg__btn is-active" type="button" data-filter="all" aria-pressed="true">All</button>
    <button class="seg__btn" type="button" data-filter="core" aria-pressed="false">Key Contributor</button>
  </div>
</div>

<!--
  One <article class="paper"> per publication.
  data-core="true"  -> also listed under "Key Contributor".
  Badge classes: badge--oral, badge--poster, badge--report. The badge is a direct child of the
  article (not inside the figure link), because it sticks out past the card's edge.
  Venue tag: <p class="paper__venue"><b>VENUE</b><span>YEAR</span></p>; add paper__venue--preprint
  for arXiv / technical reports (ink instead of blue).
  Optional press row, after the paper__links block (see PosterCopilot):
  <p class="paper__press"><span class="plate">Press</span><a href="...">Outlet</a><a href="...">Outlet</a></p>
-->
<div class="papers">

<article class="paper" data-core="true">
  <span class="badge badge--report">Tech Report</span>
  <a class="paper__figure" href="images/vibegame-teaser.webp" data-lightbox>
    <img src="images/vibegame-teaser.webp" alt="VibeGame" width="1200" height="836" loading="lazy" decoding="async">
  </a>
  <div class="paper__body">
    <h3 class="paper__title"><a href="https://vibegame.tettet.org/technical_report.pdf">VibeGame: Prompt-to-Game Development with AI-Native Engine and Self-Evolving Adversarial Agent Team</a></h3>
    <p class="paper__venue paper__venue--preprint"><b>Technical Report</b><span>2026</span></p>
    <p class="paper__authors">Wenbo Hu*, Ken Li*, <strong class="me">Jiazhe Wei*</strong>, Yukang Cao, Weiyi Hong, Jiayi Dai, Chenjun Bai, Jiajun Liang, Yucheng Liao, Ruichuan An, Zeyu Lou, Haofan Wang, Yueming Lyu, Ziwei Liu, Chenyang Si†</p>
    <div class="paper__links" role="group" aria-label="VibeGame resources">
      <a class="chip" href="https://vibegame.tettet.org/technical_report.pdf"><i class="fas fa-file-pdf" aria-hidden="true"></i><span>PDF</span></a>
      <a class="chip" href="https://vibegame.tettet.org/"><i class="fas fa-globe" aria-hidden="true"></i><span>Project Page</span></a>
      <a class="chip" href="https://github.com/tettethu/VibeGame" data-github-repo="tettethu/VibeGame">
        <i class="fab fa-github" aria-hidden="true"></i><span>Code</span>
        <span class="chip__stars" data-github-star-display role="img" hidden><i class="fas fa-star" aria-hidden="true"></i><span data-github-star-count></span></span>
      </a>
    </div>
  </div>
</article>

<article class="paper" data-core="false">
  <span class="badge badge--report">Tech Report</span>
  <a class="paper__figure" href="images/aurora-lm.webp" data-lightbox>
    <img src="images/aurora-lm.webp" alt="AURORA-LM" width="1400" height="690" loading="lazy" decoding="async">
  </a>
  <div class="paper__body">
    <h3 class="paper__title"><a href="https://arxiv.org/pdf/2608.02602">AURORA-LM: Autoencoding Unified Representation for Continuous-Latent Diffusion Language Modeling</a></h3>
    <p class="paper__venue paper__venue--preprint"><b>arXiv</b><span>2026</span></p>
    <p class="paper__authors">Jiajun Liang*, Yucheng Liao*, Yukang Cao*, <strong class="me">Jiazhe Wei</strong>, Ken Li, Wende Tan, Jiankun Zhang, ZY Cui, Jingkang Yang, Liucheng Guo, Shiqi Yang, B. Yang, Caifeng Shan, Ziwei Liu, Chenyang Si†</p>
    <div class="paper__links" role="group" aria-label="AURORA-LM resources">
      <a class="chip" href="https://arxiv.org/pdf/2608.02602"><span class="chip__arxiv" aria-hidden="true">arXiv</span><span>PDF</span></a>
      <a class="chip" href="https://aurora-lm-project.github.io/"><i class="fas fa-globe" aria-hidden="true"></i><span>Project Page</span></a>
      <a class="chip" href="https://github.com/fyv587/AURORA-LM" data-github-repo="fyv587/AURORA-LM">
        <i class="fab fa-github" aria-hidden="true"></i><span>Code</span>
        <span class="chip__stars" data-github-star-display role="img" hidden><i class="fas fa-star" aria-hidden="true"></i><span data-github-star-count></span></span>
      </a>
    </div>
  </div>
</article>

<article class="paper" data-core="true">
  <span class="badge badge--poster">Poster</span>
  <a class="paper__figure" href="images/teaser.webp" data-lightbox>
    <img src="images/teaser.webp" alt="PosterCopilot" width="1400" height="859" loading="lazy" decoding="async">
  </a>
  <div class="paper__body">
    <h3 class="paper__title"><a href="https://arxiv.org/pdf/2512.04082">PosterCopilot: Toward Layout Reasoning and Controllable Editing for Professional Graphic Design</a></h3>
    <p class="paper__venue"><b>ECCV</b><span>2026</span></p>
    <p class="paper__authors"><strong class="me">Jiazhe Wei*</strong>, Ken Li*, Tianyu Lao, Haofan Wang, Liang Wang, Caifeng Shan, Chenyang Si</p>
    <div class="paper__links" role="group" aria-label="PosterCopilot resources">
      <a class="chip" href="https://arxiv.org/pdf/2512.04082"><span class="chip__arxiv" aria-hidden="true">arXiv</span><span>PDF</span></a>
      <a class="chip" href="https://postercopilot.github.io/"><i class="fas fa-globe" aria-hidden="true"></i><span>Project Page</span></a>
      <a class="chip" href="https://github.com/JiazheWei/PosterCopilot" data-github-repo="JiazheWei/PosterCopilot">
        <i class="fab fa-github" aria-hidden="true"></i><span>Code</span>
        <span class="chip__stars" data-github-star-display role="img" hidden><i class="fas fa-star" aria-hidden="true"></i><span data-github-star-count></span></span>
      </a>
      <a class="chip" href="https://huggingface.co/void-2024/PosterCopilot"><i class="fas fa-cube" aria-hidden="true"></i><span>Weights</span></a>
    </div>
    <p class="paper__press">
      <span class="plate">Press</span>
      <a href="https://mp.weixin.qq.com/s/VUmowkcC1LGCvNX6xZYo1A" lang="zh-Hans">机器之心</a>
      <a href="https://www.51cto.com/article/831695.html">51CTO</a>
      <a href="https://finance.sina.com.cn/tech/roll/2025-12-10/doc-inhaicsy1754405.shtml" lang="zh-Hans">新浪科技</a>
    </p>
  </div>
</article>

<article class="paper" data-core="true">
  <span class="badge badge--oral">Oral</span>
  <a class="paper__figure" href="images/ALM-PU.webp" data-lightbox>
    <img src="images/ALM-PU.webp" alt="ALM-PU" width="1288" height="615" loading="lazy" decoding="async">
  </a>
  <div class="paper__body">
    <h3 class="paper__title"><a href="https://link.springer.com/article/10.1007/s10994-025-06849-3">ALM-PU: Positive and Unlabeled learning with constrained optimization</a></h3>
    <p class="paper__venue"><b>ECML-PKDD</b><span>2025</span></p>
    <p class="paper__authors"><strong class="me">Jiazhe Wei*</strong>, Yuefei Wu*, Ken Li, Bo Dong, Bin Shi†</p>
    <div class="paper__links" role="group" aria-label="ALM-PU resources">
      <a class="chip" href="https://link.springer.com/article/10.1007/s10994-025-06849-3"><i class="fas fa-file-pdf" aria-hidden="true"></i><span>PDF</span></a>
      <a class="chip" href="https://github.com/xjtu-wjz/ALM-PU-Positive-and-Unlabeled-Learning-with-Constrained-Optimization"><i class="fab fa-github" aria-hidden="true"></i><span>Code</span></a>
    </div>
  </div>
</article>

<article class="paper" data-core="true">
  <span class="badge badge--oral">Oral</span>
  <a class="paper__figure" href="images/backdoor.webp" data-lightbox>
    <img src="images/backdoor.webp" alt="NI-GDBA" width="1137" height="934" loading="lazy" decoding="async">
  </a>
  <div class="paper__body">
    <h3 class="paper__title"><a href="https://openreview.net/pdf?id=yexIJEru0l">NI-GDBA: Non-Intrusive Distributed Backdoor Attack Based on Adaptive Perturbation on Federated Graph Learning</a></h3>
    <p class="paper__venue"><b>WWW</b><span>2025</span></p>
    <p class="paper__authors">Ken Li, Bin Shi, <strong class="me">Jiazhe Wei</strong>, Bo Dong</p>
    <div class="paper__links" role="group" aria-label="NI-GDBA resources">
      <a class="chip" href="https://openreview.net/pdf?id=yexIJEru0l"><i class="fas fa-file-pdf" aria-hidden="true"></i><span>PDF</span></a>
    </div>
  </div>
</article>

</div>

<p class="papers__note"><i>* Equal contribution. † Corresponding author.</i></p>

</section>
