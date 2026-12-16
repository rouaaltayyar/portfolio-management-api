<?php

namespace Database\Seeders;

use App\Models\Education;
use App\Models\Experience;
use App\Models\Message;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Sample content for screenshots and local testing.
 * REPLACES all portfolio content: php artisan db:seed --class=DemoSeeder
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([Project::class, Service::class, Testimonial::class] as $model) {
            $model::all()->each(fn ($m) => $m->deleteFiles());
        }
        foreach ([Project::class, Service::class, Skill::class, Experience::class, Education::class, Testimonial::class, SocialLink::class, Message::class] as $model) {
            $model::query()->delete();
        }

        Profile::firstOrCreate()->update([
            'full_name' => 'Alex Morgan',
            'job_title' => 'Backend Developer · Laravel',
            'headline' => '<p>I design and build <strong>fast, secure APIs</strong> and the dashboards that run on them.</p>',
            'about' => '<p>I’m a backend developer focused on <strong>Laravel</strong> and clean REST APIs. I enjoy turning messy requirements into simple, well-tested systems.</p><p>Recently I’ve been building marketplaces, booking systems and content platforms, from database design to deployment.</p>',
            'email' => 'hello@example.com',
            'phone' => '+1 555 0100',
            'address' => 'Remote',
            'years_of_experience' => 3,
        ]);

        foreach ([['GitHub', 'https://github.com'], ['LinkedIn', 'https://linkedin.com'], ['X', 'https://x.com'], ['Instagram', 'https://instagram.com']] as $i => [$platform, $url]) {
            SocialLink::create(['platform' => $platform, 'url' => $url, 'sort_order' => $i]);
        }

        $services = [
            ['REST API development', 'Well-documented APIs with authentication, validation and tests, ready for web and mobile apps.'],
            ['Admin dashboards', 'Owner-only control panels where non-technical people manage their content safely.'],
            ['Database design', 'Normalized schemas, migrations and indexes that keep queries fast as data grows.'],
        ];
        foreach ($services as $i => [$title, $text]) {
            Service::create(['title' => $title, 'description' => "<p>$text</p>", 'sort_order' => $i]);
        }

        $skills = [
            'Backend' => [['PHP', 92], ['Laravel', 90], ['REST APIs', 88], ['MySQL', 80]],
            'Frontend' => [['React', 72], ['TypeScript', 68], ['Tailwind CSS', 75]],
            'Tools' => [['Git & GitHub', 85], ['Postman', 85], ['Docker', 60]],
        ];
        $order = 0;
        foreach ($skills as $category => $list) {
            foreach ($list as [$name, $level]) {
                Skill::create(['name' => $name, 'category' => $category, 'level' => $level, 'sort_order' => $order++]);
            }
        }

        $projects = [
            ['IT Hub', 'A freelance marketplace connecting clients with developers: <strong>roles &amp; permissions</strong>, an AI matching service and a full admin panel.', [79, 70, 229], [14, 165, 233]],
            ['Portfolio CMS', 'This site: a JSON API with an owner-only dashboard, rich-text editing and visit analytics.<ul><li>Laravel 13 + Sanctum</li><li>React + TypeScript</li></ul>', [16, 185, 129], [59, 130, 246]],
            ['Clinic Booking API', 'Appointment booking with doctor schedules, reminders and a patient history, consumed by a mobile app.', [236, 72, 153], [139, 92, 246]],
            ['Shop API', 'E-commerce backend: catalog, cart, orders and payments with webhooks and admin reports.', [245, 158, 11], [239, 68, 68]],
        ];
        foreach ($projects as $i => [$title, $text, $from, $to]) {
            Project::create([
                'title' => $title,
                'description' => "<p>$text</p>",
                'url' => 'https://example.com',
                'repo_url' => 'https://github.com',
                'image' => $this->cover($from, $to),
                'sort_order' => $i,
            ]);
        }

        Experience::create(['company' => 'Freelance', 'position' => 'Backend Developer', 'start_date' => '2024-03-01', 'end_date' => null, 'description' => '<p>APIs and dashboards for clients in e-commerce and healthcare.</p>', 'sort_order' => 0]);
        Experience::create(['company' => 'Tech Studio', 'position' => 'Junior PHP Developer', 'start_date' => '2023-01-01', 'end_date' => '2024-02-01', 'description' => '<p>Maintained Laravel apps, wrote tests and moved legacy endpoints to REST.</p>', 'sort_order' => 1]);
        Education::create(['institution' => 'University', 'degree' => 'B.Sc. Information Technology', 'start_date' => '2019-09-01', 'end_date' => '2024-07-01', 'description' => '<p>Graduation project: IT Hub marketplace.</p>', 'sort_order' => 0]);
        Education::create(['institution' => 'Backend Development Bootcamp', 'degree' => 'Laravel & REST APIs', 'start_date' => '2026-09-01', 'end_date' => '2026-12-01', 'description' => null, 'sort_order' => 1]);

        Testimonial::create(['client_name' => 'Sara K.', 'client_position' => 'Founder, Clinic app', 'content' => '<p>Clear communication and a rock-solid API. Our mobile team integrated it in days.</p>', 'sort_order' => 0]);
        Testimonial::create(['client_name' => 'Omar H.', 'client_position' => 'Product manager', 'content' => '<p>Delivered on time, with documentation and tests we actually use.</p>', 'sort_order' => 1]);
    }

    /** Abstract "app window" cover image, so the demo needs no external assets. */
    private function cover(array $from, array $to): string
    {
        [$w, $h] = [1200, 750];
        $im = imagecreatetruecolor($w, $h);
        for ($x = 0; $x < $w; $x++) {
            $t = $x / $w;
            $c = array_map(fn ($a, $b) => (int) round($a + ($b - $a) * $t), $from, $to);
            imageline($im, $x, 0, $x, $h, imagecolorallocate($im, ...$c));
        }
        $white = imagecolorallocatealpha($im, 255, 255, 255, 20);
        $soft = imagecolorallocatealpha($im, 255, 255, 255, 95);
        $line = imagecolorallocatealpha($im, 15, 23, 42, 100);
        imagefilledrectangle($im, 150, 140, 1050, 750, $white);
        foreach ([180, 210, 240] as $cx) {
            imagefilledellipse($im, $cx, 170, 14, 14, $line);
        }
        imagefilledrectangle($im, 190, 230, 520, 262, $line);
        imagefilledrectangle($im, 190, 290, 760, 306, $soft);
        imagefilledrectangle($im, 190, 320, 680, 336, $soft);
        foreach ([190, 480, 770] as $x) {
            imagefilledrectangle($im, $x, 390, $x + 250, 600, $soft);
        }

        ob_start();
        imagepng($im);
        $path = 'projects/demo-'.bin2hex(random_bytes(6)).'.png';
        Storage::disk('public')->put($path, ob_get_clean());

        return $path;
    }
}
