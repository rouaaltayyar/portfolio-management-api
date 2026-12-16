<?php

namespace App\Http\Controllers;

use App\Models\Education;
use App\Models\Experience;
use App\Models\Message;
use App\Models\PageView;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Testimonial;
use Illuminate\Http\Request;

/** Public (visitor) side: the whole page in one request, plus the contact form. */
class PortfolioController extends Controller
{
    /** @unauthenticated */
    public function show()
    {
        $ordered = fn (string $model) => $model::orderBy('sort_order')->orderBy('id')->get();

        return [
            'profile' => Profile::firstOrCreate(),
            'social_links' => $ordered(SocialLink::class),
            'services' => $ordered(Service::class),
            'skills' => $ordered(Skill::class),
            'projects' => $ordered(Project::class),
            'experiences' => $ordered(Experience::class),
            'educations' => $ordered(Education::class),
            'testimonials' => $ordered(Testimonial::class),
        ];
    }

    /** @unauthenticated */
    public function project(Project $project)
    {
        return $project;
    }

    /** Called once per visit by the frontend. shortcut: counts raw hits (no bot or repeat filtering), add a visitor cookie if numbers matter.
     *
     * @unauthenticated
     */
    public function trackView()
    {
        PageView::firstOrCreate(['date' => today()->toDateString()])->increment('views');

        return response()->noContent();
    }

    /** @unauthenticated */
    public function trackClick(Project $project)
    {
        $project->increment('clicks');

        return response()->noContent();
    }

    /** @unauthenticated */
    public function contact(Request $request)
    {
        Message::create($request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'nullable|string|max:255',
            'body' => 'required|string|max:5000',
        ]));

        return response()->json(['message' => 'Your message has been sent.'], 201);
    }
}
