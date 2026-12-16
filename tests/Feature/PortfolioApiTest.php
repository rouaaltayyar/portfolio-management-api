<?php

namespace Tests\Feature;

use App\Models\Message;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PortfolioApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    public function test_dashboard_requires_login(): void
    {
        $this->getJson('/api/admin/projects')->assertUnauthorized();
        $this->postJson('/api/admin/projects', [])->assertUnauthorized();
    }

    public function test_owner_logs_in_and_gets_token(): void
    {
        User::factory()->create(['email' => 'owner@example.com', 'password' => 'secret123']);

        $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => 'wrong'])->assertUnprocessable();
        $token = $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => 'secret123'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/admin/me')->assertOk()->assertJsonPath('email', 'owner@example.com');
    }

    public function test_project_crud_with_link_and_image(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/admin/projects', ['title' => 'No image'])->assertJsonValidationErrors(['url', 'image']);

        $id = $this->post('/api/admin/projects', [
            'title' => 'Shop',
            'url' => 'https://shop.example.com',
            'image' => UploadedFile::fake()->image('shop.jpg'),
        ], ['Accept' => 'application/json'])->assertCreated()->json('id');

        $project = Project::find($id);
        Storage::disk('public')->assertExists($project->image);
        $this->getJson("/api/projects/$id")->assertJsonPath('image_url', Storage::disk('public')->url($project->image));

        // Update with a new image through method spoofing (multipart).
        $this->post("/api/admin/projects/$id", [
            '_method' => 'PUT',
            'title' => 'Shop v2',
            'image' => UploadedFile::fake()->image('new.jpg'),
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('title', 'Shop v2');
        Storage::disk('public')->assertMissing($project->image);

        $this->putJson("/api/admin/projects/$id", ['url' => 'javascript:alert(1)'])->assertJsonValidationErrors('url');

        $this->deleteJson("/api/admin/projects/$id")->assertNoContent();
        $this->assertDatabaseCount('projects', 0);
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_rich_text_keeps_formatting_and_strips_scripts(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $html = '<p style="color:#ff0000"><strong style="color:#00ff00">Bold</strong> <em>italic</em><br>line</p>'
            .'<script>alert(1)</script><a href="javascript:alert(1)" onclick="x()">bad</a><img src=x onerror=alert(1)>';

        $about = $this->putJson('/api/admin/profile', ['about' => $html])->assertOk()->json('about');

        $this->assertStringContainsString('<strong style="color:#00ff00;">Bold</strong>', $about);
        $this->assertStringContainsString('<em>italic</em>', $about);
        $this->assertStringContainsString('color:#ff0000', $about);
        $this->assertStringContainsString('<br />', $about);
        foreach (['<script', 'javascript:', 'onclick', 'onerror', '<img'] as $bad) {
            $this->assertStringNotContainsString($bad, $about);
        }
        $this->getJson('/api/portfolio')->assertJsonPath('profile.about', $about);
    }

    public function test_public_portfolio_returns_all_sections_in_order(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->postJson('/api/admin/skills', ['name' => 'Laravel', 'sort_order' => 2])->assertCreated();
        $this->postJson('/api/admin/skills', ['name' => 'PHP', 'sort_order' => 1])->assertCreated();
        $this->postJson('/api/admin/experiences', ['company' => 'Acme', 'position' => 'Dev', 'start_date' => '2024-01-01', 'end_date' => '2023-01-01'])
            ->assertJsonValidationErrors('end_date');

        $this->getJson('/api/portfolio')->assertOk()
            ->assertJsonStructure(['profile', 'social_links', 'services', 'skills', 'projects', 'experiences', 'educations', 'testimonials'])
            ->assertJsonPath('skills.0.name', 'PHP');
    }

    public function test_views_and_project_clicks_feed_dashboard_stats(): void
    {
        $project = Project::create(['title' => 'P', 'url' => 'https://p.example.com', 'image' => 'x.png']);

        $this->postJson('/api/views')->assertNoContent();
        $this->postJson('/api/views')->assertNoContent();
        $this->postJson("/api/projects/{$project->id}/click")->assertNoContent();
        $this->getJson('/api/admin/stats')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());
        $stats = $this->getJson('/api/admin/stats')->assertOk();

        $stats->assertJsonPath('views.total', 2)
            ->assertJsonCount(30, 'views.last_30_days')
            ->assertJsonPath('views.last_30_days.29', ['date' => today()->toDateString(), 'views' => 2])
            ->assertJsonPath('top_projects.0.clicks', 1)
            ->assertJsonPath('counts.projects', 1);
    }

    public function test_contact_form_reaches_owner_inbox(): void
    {
        $this->postJson('/api/contact', ['name' => 'Visitor', 'email' => 'v@example.com', 'body' => 'Hi'])->assertCreated();

        Sanctum::actingAs(User::factory()->create());
        $message = Message::first();
        $this->getJson('/api/admin/messages')->assertJsonPath('data.0.body', 'Hi');
        $this->getJson("/api/admin/messages/{$message->id}")->assertOk();
        $this->assertNotNull($message->fresh()->read_at);
    }
}
