# Textures Directory

This directory contains texture files used by the 3D Design Canvas in the Design Studio.

## Required Texture Files

The following texture files should be placed in this directory for optimal rendering:

### Material Textures (PNG/JPG)
- `Concrete.jpg` - Concrete floor texture
- `wood.png` - Timber wall texture
- `FloorWood.png` - Wooden floor texture
- `Paving.png` - Paving stone texture
- `sandstone.jpg` - Sandstone/Stone wall texture
- `renderedbump.png` - Rendered wall texture
- `redbrick.jpg` - Red brick texture
- `roofsheet.jpg` - Standard roof sheet texture
- `rooftile.png` - Roof tile texture

### Roofing Textures
- `Ribbed.png` - Ribbed insulated roofing texture
- `corrugated.png` - Corrugated insulated roofing texture
- `VLine.png` - V-Line roofing texture
- `trimdek.png` - Trimdek roofing texture

### Environment Map (Optional)
- `environment.hdr` - HDRI environment map for realistic lighting and reflections

### Normal Maps (Optional Enhancement)
For better depth and detail, you can also add normal map versions:
- `Concrete_normal.jpg`
- `wood_normal.png`
- `FloorWood_normal.png`
- `Paving_normal.png`
- `sandstone_normal.jpg`
- `renderedbump_normal.png`
- `redbrick_normal.jpg`
- `roofsheet_normal.jpg`
- `rooftile_normal.png`
- `Ribbed_normal.png`
- `corrugated_normal.png`
- `VLine_normal.png`
- `trimdek_normal.png`

## Fallback Behavior

The application is designed to work even if textures are missing:
- Missing textures will show a warning in the console but won't crash the app
- The 3D scene will use procedurally generated textures as fallback
- Basic lighting will be used if the environment.hdr is not available

## Texture Sources

You can obtain these textures from:
1. Free texture websites (ensure proper licensing):
   - [Poly Haven](https://polyhaven.com/) - Free HDRIs and textures
   - [TextureCan](https://www.texturecan.com/)
   - [CC0 Textures](https://cc0textures.com/)
2. Create your own textures
3. Purchase from commercial texture providers

## Recommended Texture Specifications

- **Format**: PNG for transparency support, JPG for solid materials
- **Resolution**: 1024x1024 or 2048x2048 pixels
- **HDR Environment**: Minimum 2K resolution for good quality
- **File Size**: Keep under 1-2MB per texture for optimal performance
