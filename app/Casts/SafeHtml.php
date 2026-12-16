<?php

namespace App\Casts;

use HTMLPurifier;
use HTMLPurifier_Config;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;

/**
 * Rich-text field: keeps the formatting a WYSIWYG editor produces
 * (bold, italic, colors, lists, line breaks, links) and strips anything executable.
 */
class SafeHtml implements CastsAttributes
{
    private static ?HTMLPurifier $purifier = null;

    public function get($model, string $key, $value, array $attributes): ?string
    {
        return $value;
    }

    public function set($model, string $key, $value, array $attributes): ?string
    {
        return $value === null ? null : self::purifier()->purify((string) $value);
    }

    private static function purifier(): HTMLPurifier
    {
        if (self::$purifier) {
            return self::$purifier;
        }

        $config = HTMLPurifier_Config::createDefault();
        $config->set('HTML.Allowed', 'p[style],br,b[style],strong[style],i[style],em[style],u[style],s[style],strike[style],sub,sup,span[style],h1[style],h2[style],h3[style],h4[style],ul,ol,li[style],blockquote[style],code,pre,a[href|title|target|style]');
        $config->set('CSS.AllowedProperties', 'color,background-color,font-weight,font-style,text-decoration,text-align,font-size');
        $config->set('URI.AllowedSchemes', ['http' => true, 'https' => true, 'mailto' => true, 'tel' => true]);
        $config->set('Attr.AllowedFrameTargets', ['_blank']);
        // shortcut: no definition cache (slightly slower per request), enable Cache.SerializerPath if it shows in profiling
        $config->set('Cache.DefinitionImpl', null);

        return self::$purifier = new HTMLPurifier($config);
    }
}
