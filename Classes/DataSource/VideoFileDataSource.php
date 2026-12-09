<?php

declare(strict_types=1);

namespace CodeQ\VideoPreviewPropertyEditor\DataSource;

use Neos\ContentRepository\Domain\Model\NodeInterface;
use Neos\Flow\Annotations as Flow;
use Neos\Flow\ResourceManagement\ResourceManager;
use Neos\Media\Domain\Model\Video;
use Neos\Media\Domain\Repository\AssetRepository;
use Neos\Neos\Service\DataSource\AbstractDataSource;

/**
 * Gives the editor the file of the selected video, so the editor's browser can take a frame from it.
 */
class VideoFileDataSource extends AbstractDataSource
{
    protected static $identifier = 'codeq-videopreviewpropertyeditor-video-file';

    /**
     * @Flow\Inject
     * @var AssetRepository
     */
    protected $assetRepository;

    /**
     * @Flow\Inject
     * @var ResourceManager
     */
    protected $resourceManager;

    /**
     * @SuppressWarnings(PHPMD.UnusedFormalParameter)
     */
    public function getData(NodeInterface $node = null, array $arguments = []): array
    {
        $identifier = $arguments['video'] ?? null;
        if (!is_string($identifier) || $identifier === '') {
            return [];
        }

        $video = $this->assetRepository->findByIdentifier($identifier);
        if (!$video instanceof Video) {
            return [];
        }

        $resource = $video->getResource();
        $uri = $this->resourceManager->getPublicPersistentResourceUri($resource);

        return [
            // Only the path: a canvas stays readable only for a video of the same origin, and
            // most setups serve the persistent resources on every host of the installation
            'path' => is_string($uri) ? (string)parse_url($uri, PHP_URL_PATH) : '',
            'filename' => $resource->getFilename(),
        ];
    }
}
