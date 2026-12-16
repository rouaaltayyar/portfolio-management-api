<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Message;
use App\Models\PageView;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Testimonial;

/** Dashboard overview: visits, project clicks, inbox and content counts. */
class StatsController extends Controller
{
    public function __invoke()
    {
        $from = today()->subDays(29);
        $views = PageView::where('date', '>=', $from)->pluck('views', 'date')
            ->mapWithKeys(fn ($v, $d) => [substr($d, 0, 10) => $v]);

        return [
            'views' => [
                'total' => (int) PageView::sum('views'),
                'last_30_days' => collect(range(0, 29))->map(function ($i) use ($from, $views) {
                    $date = $from->copy()->addDays($i)->toDateString();

                    return ['date' => $date, 'views' => $views[$date] ?? 0];
                }),
            ],
            'top_projects' => Project::orderByDesc('clicks')->limit(5)->get(['id', 'title', 'clicks']),
            'messages' => ['total' => Message::count(), 'unread' => Message::whereNull('read_at')->count()],
            'counts' => [
                'projects' => Project::count(),
                'services' => Service::count(),
                'skills' => Skill::count(),
                'experiences' => Experience::count(),
                'educations' => Education::count(),
                'testimonials' => Testimonial::count(),
                'social_links' => SocialLink::count(),
            ],
        ];
    }
}
